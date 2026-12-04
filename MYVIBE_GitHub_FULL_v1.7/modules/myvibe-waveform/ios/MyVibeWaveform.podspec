Pod::Spec.new do |s|
  s.name = 'MyVibeWaveform'
  s.version = '1.0.0'
  s.summary = 'Local MYVIBE audio envelope analyzer'
  s.description = 'Analyzes local audio files for synchronized visualization.'
  s.author = 'MYVIBE'
  s.homepage = 'https://expo.dev'
  s.license = { :type => 'MIT' }
  s.platforms = { :ios => '16.0' }
  s.source = { :git => 'https://github.com/expo/expo.git' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.{h,m,mm,swift}'
  s.frameworks = 'AVFoundation'
  s.swift_version = '5.9'
end
