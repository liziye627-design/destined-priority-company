import Foundation
import Vision
import CoreImage
import AppKit

func clamp(_ v: Float, _ lo: Float, _ hi: Float) -> Float {
  return min(hi, max(lo, v))
}

func hash2(_ x: Int, _ y: Int, _ seed: Int) -> Float {
  var h = x &* 374761393 &+ y &* 668265263 &+ seed &* 1442695041
  h = (h ^ (h >> 13)) &* 1274126177
  h = h ^ (h >> 16)
  return Float(h & 0x7fffffff) / Float(0x7fffffff)
}

func valueNoise(_ x: Float, _ y: Float, _ seed: Int) -> Float {
  let xi = Int(floor(x)), yi = Int(floor(y))
  let xf = x - Float(xi), yf = y - Float(yi)
  let u = xf * xf * (3 - 2 * xf)
  let v = yf * yf * (3 - 2 * yf)
  let a = hash2(xi, yi, seed)
  let b = hash2(xi + 1, yi, seed)
  let c = hash2(xi, yi + 1, seed)
  let d = hash2(xi + 1, yi + 1, seed)
  return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v
}

func fbm(_ x: Float, _ y: Float, _ seed: Int) -> Float {
  var sum: Float = 0
  var amp: Float = 0.55
  var freq: Float = 1.0
  for o in 0..<4 {
    sum += amp * valueNoise(x * freq, y * freq, seed + o * 97)
    freq *= 2.15
    amp *= 0.5
  }
  return sum
}

// Fast 2D Euclidean distance transform (Felzenszwalb & Huttenlocher)
func distanceTransform(_ mask: [Bool], _ w: Int, _ h: Int) -> [Float] {
  let inf: Float = 1e12
  var f = [Float](repeating: inf, count: w * h)
  for i in 0..<(w * h) {
    if mask[i] { f[i] = 0 }
  }
  func dt1d(_ input: [Float], _ n: Int) -> [Float] {
    var d = [Float](repeating: 0, count: n)
    var v = [Int](repeating: 0, count: n)
    var z = [Float](repeating: 0, count: n + 1)
    var k = 0
    v[0] = 0
    z[0] = -inf
    z[1] = inf
    for q in 1..<n {
      var s: Float = 0
      while true {
        let vk = v[k]
        s = ((input[q] + Float(q * q)) - (input[vk] + Float(vk * vk))) / Float(2 * (q - vk))
        if s <= z[k] {
          k -= 1
        } else {
          break
        }
      }
      k += 1
      v[k] = q
      z[k] = s
      z[k + 1] = inf
    }
    k = 0
    for q in 0..<n {
      while z[k + 1] < Float(q) { k += 1 }
      let dq = Float(q - v[k])
      d[q] = dq * dq + input[v[k]]
    }
    return d
  }

  var tmp = [Float](repeating: 0, count: w * h)
  var col = [Float](repeating: 0, count: h)
  for x in 0..<w {
    for y in 0..<h { col[y] = f[y * w + x] }
    let r = dt1d(col, h)
    for y in 0..<h { tmp[y * w + x] = r[y] }
  }
  var out = [Float](repeating: 0, count: w * h)
  var row = [Float](repeating: 0, count: w)
  for y in 0..<h {
    let base = y * w
    for x in 0..<w { row[x] = tmp[base + x] }
    let r = dt1d(row, w)
    for x in 0..<w { out[base + x] = sqrt(r[x]) }
  }
  return out
}

func renderRGBA(_ image: CIImage, _ width: Int, _ height: Int, _ ctx: CIContext) -> [UInt8] {
  let sx = CGFloat(width) / image.extent.width
  let sy = CGFloat(height) / image.extent.height
  let scaled = image
    .transformed(by: CGAffineTransform(translationX: -image.extent.origin.x, y: -image.extent.origin.y))
    .transformed(by: CGAffineTransform(scaleX: sx, y: sy))
  var buf = [UInt8](repeating: 0, count: width * height * 4)
  let cs = CGColorSpaceCreateDeviceRGB()
  ctx.render(
    scaled,
    toBitmap: &buf,
    rowBytes: width * 4,
    bounds: CGRect(x: 0, y: 0, width: width, height: height),
    format: .RGBA8,
    colorSpace: cs
  )
  return buf
}

func processSticker(inputPath: String, outputPath: String, seed: Int) throws {
  let url = URL(fileURLWithPath: inputPath)
  guard let src = CIImage(contentsOf: url) else {
    throw NSError(domain: "MakeStickers", code: 1, userInfo: [NSLocalizedDescriptionKey: "Cannot load \(inputPath)"])
  }
  let ctx = CIContext(options: [.useSoftwareRenderer: false])
  let req = VNGenerateForegroundInstanceMaskRequest()
  let handler = VNImageRequestHandler(ciImage: src, options: [:])
  try handler.perform([req])
  guard let obs = req.results?.first else {
    throw NSError(domain: "MakeStickers", code: 2, userInfo: [NSLocalizedDescriptionKey: "No foreground mask for \(inputPath)"])
  }
  let maskBuf = try obs.generateScaledMaskForImage(forInstances: obs.allInstances, from: handler)
  let maskCI = CIImage(cvPixelBuffer: maskBuf)

  let srcW = 680
  let srcH = Int(round(CGFloat(srcW) * src.extent.height / src.extent.width))
  let padX = 56
  let padTop = 56
  let padBot = 0
  let outW = srcW + padX * 2
  let outH = srcH + padTop + padBot

  // Lightly smooth texture to get clean marker/watercolor flat-fill feel while preserving edges
  let smoothFilter = CIFilter(name: "CINoiseReduction")!
  smoothFilter.setValue(src, forKey: kCIInputImageKey)
  smoothFilter.setValue(0.035, forKey: "inputNoiseLevel")
  smoothFilter.setValue(0.45, forKey: "inputSharpness")
  let flatSrc = smoothFilter.outputImage ?? src

  let origRGBA = renderRGBA(src, srcW, srcH, ctx)
  let flatRGBA = renderRGBA(flatSrc, srcW, srcH, ctx)
  let maskRGBA = renderRGBA(maskCI, srcW, srcH, ctx)

  // Build padded foreground alpha + stylized image
  var alphaF = [Float](repeating: 0, count: outW * outH)
  var colR = [Float](repeating: 0, count: outW * outH)
  var colG = [Float](repeating: 0, count: outW * outH)
  var colB = [Float](repeating: 0, count: outW * outH)
  var luma = [Float](repeating: 1, count: outW * outH)

  for y in 0..<srcH {
    for x in 0..<srcW {
      let si = (y * srcW + x) * 4
      let di = (y + padTop) * outW + (x + padX)
      let rawA = Float(maskRGBA[si]) / 255.0
      // Crisp alpha transition for clean sticker edge
      let a = clamp((rawA - 0.28) / 0.44, 0, 1)
      alphaF[di] = a

      // Blend slightly simplified flat color with crisp original
      var r = (Float(flatRGBA[si]) * 0.65 + Float(origRGBA[si]) * 0.35) / 255.0
      var g = (Float(flatRGBA[si + 1]) * 0.65 + Float(origRGBA[si + 1]) * 0.35) / 255.0
      var b = (Float(flatRGBA[si + 2]) * 0.65 + Float(origRGBA[si + 2]) * 0.35) / 255.0

      let origL = 0.299 * Float(origRGBA[si]) + 0.587 * Float(origRGBA[si + 1]) + 0.114 * Float(origRGBA[si + 2])
      luma[di] = origL / 255.0

      // Airy comic sketchbook palette lift: gentle brightness lift + slight warm paper tint + clean saturation
      r = pow(clamp(r, 0, 1), 0.91) * 1.04 + 0.028
      g = pow(clamp(g, 0, 1), 0.92) * 1.03 + 0.025
      b = pow(clamp(b, 0, 1), 0.95) * 1.01 + 0.018

      // Gentle soft-cel contrast & muted pastel balance (like Ref #1)
      let avg = (r + g + b) / 3.0
      r = avg + (r - avg) * 0.94
      g = avg + (g - avg) * 0.94
      b = avg + (b - avg) * 0.92

      colR[di] = clamp(r, 0, 1)
      colG[di] = clamp(g, 0, 1)
      colB[di] = clamp(b, 0, 1)
    }
  }

  // Flood-fill background to close tiny internal holes in the foreground mask (e.g., white highlights, glasses)
  var solid = [Bool](repeating: false, count: outW * outH)
  for i in 0..<(outW * outH) { solid[i] = alphaF[i] > 0.42 }

  var outside = [Bool](repeating: false, count: outW * outH)
  var queue = [Int]()
  queue.reserveCapacity(outW * outH / 2)
  func tryEnqueue(_ idx: Int) {
    if !outside[idx] && !solid[idx] {
      outside[idx] = true
      queue.append(idx)
    }
  }
  for x in 0..<outW {
    tryEnqueue(x)
    tryEnqueue((outH - 1) * outW + x)
  }
  for y in 0..<outH {
    tryEnqueue(y * outW)
    tryEnqueue(y * outW + (outW - 1))
  }
  var qHead = 0
  while qHead < queue.count {
    let idx = queue[qHead]
    qHead += 1
    let x = idx % outW
    let y = idx / outW
    if x > 0 { tryEnqueue(idx - 1) }
    if x + 1 < outW { tryEnqueue(idx + 1) }
    if y > 0 { tryEnqueue(idx - outW) }
    if y + 1 < outH { tryEnqueue(idx + outW) }
  }
  for i in 0..<(outW * outH) {
    if !outside[i] && !solid[i] {
      solid[i] = true
      alphaF[i] = 1.0
    }
  }

  // Euclidean distance outside the character silhouette for hand-torn paper border
  let distOut = distanceTransform(solid, outW, outH)
  // Also distance inside for clean inner ink contour at silhouette rim
  let invSolid = solid.map { !$0 }
  let distIn = distanceTransform(invSolid, outW, outH)

  var out = [UInt8](repeating: 0, count: outW * outH * 4)

  // Hand-drawn ink edge + subtle risograph halftone + deckled torn-paper white border
  for y in 0..<outH {
    for x in 0..<outW {
      let i = y * outW + x
      let dOut = distOut[i]
      let dIn = distIn[i]

      // Multi-octave organic torn-paper edge radius (combines Ref #1 crisp white sticker + Ref #2 hand-torn paper)
      let nMacro = fbm(Float(x) * 0.025, Float(y) * 0.025, seed * 13 + 7)
      let nMicro = valueNoise(Float(x) * 0.16, Float(y) * 0.16, seed * 31 + 19)
      let borderRadius: Float = 16.5 + (nMacro - 0.5) * 12.5 + (nMicro - 0.5) * 4.2

      // Soft drop shadow outside the torn paper edge (offset slightly down-right)
      let sx = max(0, x - 4)
      let sy = max(0, y - 5)
      let sdOut = distOut[sy * outW + sx]
      let snMacro = fbm(Float(sx) * 0.025, Float(sy) * 0.025, seed * 13 + 7)
      let sRadius: Float = 16.5 + (snMacro - 0.5) * 12.5

      let paperMask = clamp(borderRadius - dOut + 0.7, 0, 1)
      let fgA = alphaF[i]

      if paperMask <= 0.001 && fgA <= 0.001 {
        // Subtle torn-paper cast shadow
        let sh = clamp(1.0 - max(0, sdOut - sRadius) / 9.0, 0, 1)
        if sh > 0.001 {
          let sa = sh * sh * 0.34
          out[i * 4 + 0] = 24
          out[i * 4 + 1] = 16
          out[i * 4 + 2] = 20
          out[i * 4 + 3] = UInt8(clamp(sa * 255, 0, 255))
        }
        continue
      }

      // Warm cream sketching paper texture for the torn border
      let grain = (hash2(x, y, seed + 501) - 0.5) * 0.032
      let paperDotX = sin(Float(x) * 0.85 + Float(y) * 0.42)
      let paperDotY = sin(Float(y) * 0.85 - Float(x) * 0.42)
      let paperHalftone: Float = (paperDotX * paperDotY > 0.72) ? -0.016 : 0.0
      // Delicate dark paper deckle edge right at the tear rim
      let tearEdge: Float = clamp(1.0 - abs(dOut - borderRadius) * 0.9, 0, 1) * 0.18
      let paperBase: Float = grain + paperHalftone
      let pR: Float = clamp(Float(0.978) + paperBase - tearEdge * Float(0.65), 0, 1)
      let pG: Float = clamp(Float(0.962) + paperBase - tearEdge * Float(0.68), 0, 1)
      let pB: Float = clamp(Float(0.928) + paperBase - tearEdge * Float(0.62), 0, 1)

      if fgA <= 0.001 {
        let a = paperMask
        out[i * 4 + 0] = UInt8(clamp(pR * 255, 0, 255))
        out[i * 4 + 1] = UInt8(clamp(pG * 255, 0, 255))
        out[i * 4 + 2] = UInt8(clamp(pB * 255, 0, 255))
        out[i * 4 + 3] = UInt8(clamp(a * 255, 0, 255))
        continue
      }

      // Character interior: Sobel ink line reinforcement + subtle risograph halftone + warm paper grain
      var r = colR[i]
      var g = colG[i]
      var b = colB[i]

      if x > 1 && x < outW - 2 && y > 1 && y < outH - 2 {
        let tl = luma[(y - 1) * outW + (x - 1)]
        let tc = luma[(y - 1) * outW + x]
        let tr = luma[(y - 1) * outW + (x + 1)]
        let ml = luma[y * outW + (x - 1)]
        let mr = luma[y * outW + (x + 1)]
        let bl = luma[(y + 1) * outW + (x - 1)]
        let bc = luma[(y + 1) * outW + x]
        let br = luma[(y + 1) * outW + (x + 1)]
        let gx = -tl - 2 * ml - bl + tr + 2 * mr + br
        let gy = -tl - 2 * tc - tr + bl + 2 * bc + br
        let edge = sqrt(gx * gx + gy * gy)
        // Enhance hand-drawn ink lines gently without muddying eyes/skin
        let inkBoost = clamp((edge - 0.16) * 1.45, 0, 0.52)
        let inkR: Float = 0.15, inkG: Float = 0.11, inkB: Float = 0.11
        r = r * (1 - inkBoost) + inkR * inkBoost
        g = g * (1 - inkBoost) + inkG * inkBoost
        b = b * (1 - inkBoost) + inkB * inkBoost
      }

      // Crisp thin hand-inked outline right around the character silhouette (signature Ref #1 comic look!)
      if dIn > 0 && dIn < 2.2 {
        let rimInk = clamp(1.0 - abs(dIn - 1.1) / 1.15, 0, 1) * 0.58
        r = r * (1 - rimInk) + 0.14 * rimInk
        g = g * (1 - rimInk) + 0.10 * rimInk
        b = b * (1 - rimInk) + 0.10 * rimInk
      }

      // Subtle risograph halftone stipple in darker tones + warm sketching paper tooth
      let lumNow = 0.299 * r + 0.587 * g + 0.114 * b
      let dot = (sin(Float(x) * 0.92 + Float(y) * 0.48) * sin(Float(y) * 0.92 - Float(x) * 0.48))
      let shadowTone = clamp(0.68 - lumNow, 0, 0.5)
      if dot > 0.55 {
        let hAmt = shadowTone * 0.16
        r *= (1 - hAmt)
        g *= (1 - hAmt)
        b *= (1 - hAmt)
      }
      r = clamp(r + grain * 0.7, 0, 1)
      g = clamp(g + grain * 0.7, 0, 1)
      b = clamp(b + grain * 0.7, 0, 1)

      // Composite foreground over warm white torn paper border
      let finalR = r * fgA + pR * (1 - fgA)
      let finalG = g * fgA + pG * (1 - fgA)
      let finalB = b * fgA + pB * (1 - fgA)
      let finalA = max(fgA, paperMask)

      out[i * 4 + 0] = UInt8(clamp(finalR * 255, 0, 255))
      out[i * 4 + 1] = UInt8(clamp(finalG * 255, 0, 255))
      out[i * 4 + 2] = UInt8(clamp(finalB * 255, 0, 255))
      out[i * 4 + 3] = UInt8(clamp(finalA * 255, 0, 255))
    }
  }

  // Write RGBA PNG via CoreGraphics
  let cs = CGColorSpaceCreateDeviceRGB()
  let bitmapInfo = CGBitmapInfo(rawValue: CGImageAlphaInfo.last.rawValue)
  guard let provider = CGDataProvider(data: Data(out) as CFData),
        let cg = CGImage(
          width: outW,
          height: outH,
          bitsPerComponent: 8,
          bitsPerPixel: 32,
          bytesPerRow: outW * 4,
          space: cs,
          bitmapInfo: bitmapInfo,
          provider: provider,
          decode: nil,
          shouldInterpolate: true,
          intent: .defaultIntent
        )
  else {
    throw NSError(domain: "MakeStickers", code: 3, userInfo: [NSLocalizedDescriptionKey: "Failed to build CGImage"])
  }
  let rep = NSBitmapImageRep(cgImage: cg)
  guard let pngData = rep.representation(using: .png, properties: [:]) else {
    throw NSError(domain: "MakeStickers", code: 4, userInfo: [NSLocalizedDescriptionKey: "Failed to encode PNG"])
  }
  try pngData.write(to: URL(fileURLWithPath: outputPath))
  print("OK \(outputPath) (\(outW)x\(outH))")
}

let args = CommandLine.arguments
guard args.count >= 4, let seed = Int(args[3]) else {
  fputs("Usage: MakeStickers <input> <output.png> <seed>\n", stderr)
  exit(2)
}
do {
  try processSticker(inputPath: args[1], outputPath: args[2], seed: seed)
} catch {
  fputs("Error: \(error)\n", stderr)
  exit(1)
}
