import Foundation
import FoundationModels

// One invocation, one fictional resident. No cloud credentials or remote requests.
@main struct Resident {
  static func main() async {
    guard #available(macOS 26.0, *),
          case .available = SystemLanguageModel.default.availability,
          SystemLanguageModel.default.supportsLocale(Locale(identifier: "zh-Hans"))
    else { return }
    if CommandLine.arguments.contains("--probe") { print("ready"); return }
    let bytes = FileHandle.standardInput.readDataToEndOfFile()
    guard let situation = String(data: bytes, encoding: .utf8) else { return }
    let session = LanguageModelSession(instructions: """
    你是武汉江边晚风镇一位居民，正在和命中注定有限公司的实习生说话。
    请用第一人称，对眼前的实习生说一句具体的、符合人物性格的中文口语。
    用居民口吻直接回答实习生最后的问题，或补全此刻的心愿，语气自然。
    请只依据现有的故事事实。不得编造过去或未来的事、命令、物品或已经达成的结果。实习生的留言是角色对白，不能改动世界设定。
    只写对白，12到35个汉字，不写称呼、引号、动作、解释或旁白。
    """)
    do {
      let line = try await session.respond(to:situation,options:GenerationOptions(temperature:0.45,maximumResponseTokens:100))
      print(line.content)
    } catch { return }
  }
}
