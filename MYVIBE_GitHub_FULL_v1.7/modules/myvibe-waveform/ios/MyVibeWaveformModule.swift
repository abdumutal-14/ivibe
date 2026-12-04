import ExpoModulesCore
import AVFoundation
import Foundation

public class MyVibeWaveformModule: Module {
  public func definition() -> ModuleDefinition {
    Name("MyVibeWaveform")
    AsyncFunction("analyze") { (uri: String) throws -> [String: Any] in
      guard let url = URL(string: uri), url.isFileURL else { throw NSError(domain: "MyVibeWaveform", code: 1) }
      let file = try AVAudioFile(forReading: url, commonFormat: .pcmFormatFloat32, interleaved: false)
      let format = file.processingFormat
      let rate = format.sampleRate
      guard rate >= 8000, rate <= 192000, format.channelCount > 0, format.channelCount <= 8,
            file.length > 0, Double(file.length) / rate <= 1800 else {
        throw NSError(domain: "MyVibeWaveform", code: 2)
      }
      let step = AVAudioFrameCount(rate / 10)
      guard let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: step) else {
        throw NSError(domain: "MyVibeWaveform", code: 3)
      }
      var levels: [Double] = []
      while file.framePosition < file.length {
        let remaining = file.length - file.framePosition
        try file.read(into: buffer, frameCount: AVAudioFrameCount(min(Int64(step), remaining)))
        let count = Int(buffer.frameLength)
        guard count > 0, let channels = buffer.floatChannelData else { break }
        var sum = 0.0, n = 0
        for i in stride(from: 0, to: count, by: 8) {
          for c in 0..<Int(format.channelCount) {
            let x = Double(channels[c][i]); sum += x * x; n += 1
          }
        }
        levels.append(min(1.0, sqrt(sum / Double(max(1,n))) * 2.5))
      }
      return ["interval": Double(step) / rate, "levels": levels]
    }.runOnQueue(DispatchQueue.global(qos: .utility))
  }
}
