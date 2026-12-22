import Foundation

// Prismata's two sound libraries as recordings, with their recipes. A product of its own, so an app
// that wants no sound carries none. It plays nothing: a library or an app plays the file in an
// ambient, mixing session, which obeys the silent switch.

/// A library of sounds. `gentle` is for anyone `main` sets on edge, misophonia included.
public enum PrismataSoundLibrary: String, CaseIterable, Codable, Sendable { case main, gentle }

/// The materials' voices.
public enum PrismataSoundVoice: String, CaseIterable, Codable, Sendable { case resin, stone, frost, haze, plastic }

/// The moments that have a sound.
public enum PrismataSoundCue: String, CaseIterable, Codable, Sendable {
    case tap, release, select, toggleOn = "toggle-on", toggleOff = "toggle-off", detent, limit, present, dismiss, focus, arrive, success, attention, danger, lift, drop

    /// Whether the cue has a contact that waits for its animation to arrive: a switch's catch, a sheet's rest.
    public var lands: Bool {
        switch self {
        case .select, .toggleOn, .toggleOff, .present, .arrive, .success, .danger: true
        default: false
        }
    }

    public var voice: PrismataSoundVoice {
        switch self {
        case .tap, .release, .select, .toggleOn, .toggleOff, .lift, .drop: .resin
        case .detent, .limit: .stone
        case .present, .dismiss: .frost
        case .focus, .arrive: .haze
        case .success, .attention, .danger: .plastic
        }
    }
}

/// The volumes a recording can take: overall, by material and by cue, each 0 to 1.5. They multiply.
/// The elements inside a cue (contact, weight, travel, texture) need the renderer: see `recipes`.
public struct PrismataSoundVolume: Codable, Hashable, Sendable {
    public var overall: Double
    public var voices: [String: Double]
    public var cues: [String: Double]
    public init(overall: Double = 1, voices: [PrismataSoundVoice: Double] = [:], cues: [PrismataSoundCue: Double] = [:]) {
        self.overall = overall
        self.voices = Dictionary(uniqueKeysWithValues: voices.map { ($0.key.rawValue, $0.value) })
        self.cues = Dictionary(uniqueKeysWithValues: cues.map { ($0.key.rawValue, $0.value) })
    }
    /// The gain to play `cue` at. However the volumes are set, it is never more than 1.5.
    public func gain(for cue: PrismataSoundCue) -> Double {
        min(1.5, max(0, overall) * max(0, voices[cue.voice.rawValue] ?? 1) * max(0, cues[cue.rawValue] ?? 1))
    }
}

public enum PrismataSounds {
    /// How many recordings a cue has. Play them in turn, never one twice running.
    public static func takes(in library: PrismataSoundLibrary) -> Int { library == .main ? 3 : 1 }
    /// A cue's recording, or nil where the library keeps that moment silent. `landed` is true when the cue's own
    /// animation runs beside it, so that the contact comes when the animation arrives; false where motion is reduced.
    public static func url(for cue: PrismataSoundCue, in library: PrismataSoundLibrary = .main, take: Int = 1, landed: Bool = false) -> URL? {
        Bundle.module.url(forResource: "\(cue.rawValue)-\(take)\(landed && cue.lands && library == .main ? "-landed" : "")", withExtension: "wav", subdirectory: "Resources/\(library.rawValue)")
    }
    /// The recipes (`sounds.json`), for a renderer that offers every volume.
    public static var recipes: URL? { Bundle.module.url(forResource: "sounds", withExtension: "json", subdirectory: "Resources") }
}
