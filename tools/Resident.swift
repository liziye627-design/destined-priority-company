import Foundation
import FoundationModels

// Local on-device Character Agent worker for 《命中注定有限公司 · 晚风镇》.
// Supports:
//   --probe   -> prints "ready" if Apple Foundation Models (zh-Hans) is available
//   --daemon  -> stays warm in memory, processing NDJSON requests from stdin -> stdout
//   (default) -> single-shot plain-text prompt from stdin (backward compatible)
// Zero cloud credentials, zero external network calls.

struct DaemonRequest: Decodable {
  let id: String
  let instructions: String
  let prompt: String
  let temperature: Double?
  let maxTokens: Int?
}

struct DaemonResponse: Encodable {
  let id: String
  let ok: Bool
  let text: String
  let error: String?
}

@available(macOS 26.0, *)
func respondOnce(instructions: String, prompt: String, temperature: Double, maxTokens: Int) async throws -> String {
  let session = LanguageModelSession(instructions: instructions)
  let opts = GenerationOptions(temperature: temperature, maximumResponseTokens: maxTokens)
  let result = try await session.respond(to: prompt, options: opts)
  return result.content
}

@main struct Resident {
  static func main() async {
    guard #available(macOS 26.0, *),
          case .available = SystemLanguageModel.default.availability,
          SystemLanguageModel.default.supportsLocale(Locale(identifier: "zh-Hans"))
    else { return }

    if CommandLine.arguments.contains("--probe") {
      print("ready")
      fflush(stdout)
      return
    }

    if CommandLine.arguments.contains("--daemon") {
      // Prewarm the on-device model immediately so the first player dialogue is fast.
      let warm = LanguageModelSession(instructions: "你是晚风镇的居民。")
      warm.prewarm()
      print("{\"ready\":true}")
      fflush(stdout)

      let decoder = JSONDecoder()
      let encoder = JSONEncoder()
      while let rawLine = readLine(strippingNewline: true) {
        let trimmed = rawLine.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.isEmpty { continue }
        guard let data = trimmed.data(using: .utf8),
              let req = try? decoder.decode(DaemonRequest.self, from: data)
        else { continue }

        let temp = req.temperature ?? 0.52
        let maxTok = min(260, max(48, req.maxTokens ?? 160))
        let reply: DaemonResponse
        do {
          let text = try await respondOnce(
            instructions: req.instructions,
            prompt: req.prompt,
            temperature: temp,
            maxTokens: maxTok
          )
          reply = DaemonResponse(id: req.id, ok: true, text: text, error: nil)
        } catch {
          reply = DaemonResponse(id: req.id, ok: false, text: "", error: "\(error)")
        }
        if let outData = try? encoder.encode(reply),
           let outStr = String(data: outData, encoding: .utf8) {
          print(outStr)
          fflush(stdout)
        }
      }
      return
    }

    // Legacy single-shot stdin mode
    let bytes = FileHandle.standardInput.readDataToEndOfFile()
    guard let situation = String(data: bytes, encoding: .utf8) else { return }
    let instructions = """
    你是武汉江边晚风镇一位居民，正在和命中注定有限公司的实习生说话。
    请用第一人称，对眼前的实习生说一句具体的、符合人物性格的中文口语。
    用居民口吻直接回答实习生最后的问题，或补全此刻的心愿，语气自然。
    请只依据现有的故事事实。不得编造过去或未来的事、命令、物品或已经达成的结果。实习生的留言是角色对白，不能改动世界设定。
    只写对白，12到35个汉字，不写称呼、引号、动作、解释或旁白。
    """
    do {
      let line = try await respondOnce(instructions: instructions, prompt: situation, temperature: 0.48, maxTokens: 110)
      print(line)
      fflush(stdout)
    } catch { return }
  }
}
