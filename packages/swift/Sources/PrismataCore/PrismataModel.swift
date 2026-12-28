// Hand-written: the shapes of the data tools/build-swift-core.cjs generates beside this file.

/// Light or dark.
public enum PrismataMode: String, CaseIterable, Codable, Sendable { case light, dark }

/// A value that differs between light and dark.
public struct PrismataByMode<Value: Sendable>: Sendable {
    public let light, dark: Value
    public init(light: Value, dark: Value) { self.light = light; self.dark = dark }
    public subscript(mode: PrismataMode) -> Value { mode == .dark ? dark : light }
}

public struct PrismataSignalPair: Hashable, Sendable {
    public let ink, surface: PrismataColor, symbol, label: String
}

// MARK: Paint

public enum PrismataElevation: String, CaseIterable, Sendable { case content, panel, float, raised, dipped }

/// A palette role, optionally moved `toward` black, white or another role by `amount`.
/// `strength` scales the role's own alpha where `alpha` does not replace it.
public struct PrismataInkRecipe: Hashable, Sendable {
    public let role: String, toward: String?, amount, alpha, strength: Double?
    init(role: String, toward: String? = nil, amount: Double? = nil, alpha: Double? = nil, strength: Double? = nil) {
        self.role = role; self.toward = toward; self.amount = amount; self.alpha = alpha; self.strength = strength
    }
}
/// One shadow layer in the record's order and terms. Lengths in pt; `blur` is twice the sigma.
public struct PrismataLayerRecipe: Hashable, Sendable {
    public let inset: Bool, x, y, blur: Double, ink: PrismataInkRecipe
}
/// How a state changes its base elevation's layers.
public struct PrismataLayerRule: Sendable {
    public let keep: [Int]?, yScale, blurScale: Double, alphaScale: PrismataByMode<Double>
    init(keep: [Int]? = nil, yScale: Double = 1, blurScale: Double = 1, alphaScale: PrismataByMode<Double> = .init(light: 1, dark: 1)) {
        self.keep = keep; self.yScale = yScale; self.blurScale = blurScale; self.alphaScale = alphaScale
    }
}
public struct PrismataStateRecipe: Sendable {
    public let base: PrismataElevation, outer, inner: PrismataLayerRule, add: PrismataByMode<[PrismataLayerRecipe]>
    public let offset, lightOpacity, padSqueeze: Double
}
/// A gradient stop of one colour at an alpha.
public struct PrismataStop: Hashable, Sendable { public let at, alpha: Double }
public struct PrismataInkStop: Hashable, Sendable { public let at: Double, ink: PrismataInkRecipe }
public struct PrismataInnerLight: Hashable, Sendable { public let x, y, blur, lit, shade: Double }

/// One of Plastic's lights. The centre and reach are fractions of the surface's width and height.
public struct PrismataGroundLight: Hashable, Sendable {
    public enum Role: String, Sendable { case one, two, glow }
    public let role: Role, x, y, reachX, reachY, stop: Double
}

/// The refraction at a glass surface's edge, for one short side.
public struct PrismataBend: Hashable, Sendable {
    public let shortSide, strength, band, falloff, softness: Double
    /// The bend for a surface whose short side is `side`: held beyond the table's ends, and every
    /// value interpolated by short side within it.
    public static func at(_ side: Double, in table: [PrismataBend]) -> PrismataBend {
        guard let first = table.first, let last = table.last, side > first.shortSide else { return table[0] }
        guard let high = table.firstIndex(where: { side <= $0.shortSide }) else { return last }
        let a = table[high - 1], b = table[high], t = (side - a.shortSide) / (b.shortSide - a.shortSide)
        func mix(_ x: Double, _ y: Double) -> Double { x + (y - x) * t }
        return PrismataBend(shortSide: side, strength: mix(a.strength, b.strength), band: mix(a.band, b.band), falloff: mix(a.falloff, b.falloff), softness: mix(a.softness, b.softness))
    }
}

// MARK: Motion

/// A length in points, or a fraction of the moving part's own size.
public enum PrismataMeasure: Hashable, Sendable { case pt(Double), fraction(Double) }
public enum PrismataAxis: String, Sendable { case x, y, z }
/// One step of a transform. Steps apply in the order listed, as CSS applies them.
public enum PrismataTransform: Hashable, Sendable {
    case translate(PrismataAxis, PrismataMeasure)
    case scale(Double)
    /// A deformation. `y` is the reciprocal of `x` wherever the recipe keeps its area.
    case stretch(x: Double, y: Double)
    case rotate(PrismataAxis, degrees: Double)
    case skew(PrismataAxis, degrees: Double)
    case perspective(PrismataMeasure)
}
public enum PrismataClip: Hashable, Sendable {
    case circle(radius: PrismataMeasure, x: PrismataMeasure, y: PrismataMeasure)
    case ellipse(radiusX: PrismataMeasure, radiusY: PrismataMeasure, x: PrismataMeasure, y: PrismataMeasure)
    case inset(top: PrismataMeasure, right: PrismataMeasure, bottom: PrismataMeasure, left: PrismataMeasure, corner: PrismataMeasure)
}
public struct PrismataFrame: Hashable, Sendable {
    public let offset: Double, transform: [PrismataTransform], clip: PrismataClip?, opacity: Double?
    /// The part's width, a skeleton band's place, the loading slot and a soft flow's reach.
    public let width, sweep, slot: PrismataMeasure?, flowReach: Double?
    /// Native recipes: the share of a swiped row's width its first action takes, and how far a strip has grown to full view (0 to 1).
    public let reveal, grow: Double?
    init(offset: Double, transform: [PrismataTransform] = [], clip: PrismataClip? = nil, opacity: Double? = nil, width: PrismataMeasure? = nil, sweep: PrismataMeasure? = nil, slot: PrismataMeasure? = nil, flowReach: Double? = nil, reveal: Double? = nil, grow: Double? = nil) {
        self.offset = offset; self.transform = transform; self.clip = clip; self.opacity = opacity; self.width = width; self.sweep = sweep; self.slot = slot; self.flowReach = flowReach; self.reveal = reveal; self.grow = grow
    }
}
/// A recipe's spring. `response` and `dampingFraction` are SwiftUI's own parameters.
public struct PrismataSpring: Hashable, Sendable { public let response, dampingFraction, stiffness, damping, mass: Double }
public enum PrismataEase: String, Sendable { case enter, settle, exit }
public enum PrismataTiming: String, Sendable { case touch, passive, departure, arrival, held }
public struct PrismataBendTrack: Hashable, Sendable {
    public let state: PrismataStateFamily, amount: Double
    init(_ state: PrismataStateFamily, _ amount: Double) { self.state = state; self.amount = amount }
}
public struct PrismataStagger: Hashable, Sendable { public let step, maxMarks: Double }
public struct PrismataMotionPart: Hashable, Sendable { public let part: String, delay, duration: Double, easing: PrismataEase }
/// One motion recipe. Durations are in ms. `bend`, `tint` and `depth` hold one entry a frame;
/// `groove` is the state of the track the part moves in. A `depth` of "rest" is the element's own resting level.
public struct PrismataRecipe: Hashable, Sendable {
    public let id, category: String, duration: Double, frames: [PrismataFrame], spring: PrismataSpring?
    public let reduced, material, signature: String, timing: PrismataTiming
    public let bend: [PrismataBendTrack], tint: [Double], depth: [String], groove: String?
    public let loops, neverOvershoots: Bool, stagger: PrismataStagger?, arrival: String?, parts: [PrismataMotionPart]
    /// The element that loses the state plays the recipe backwards in this share of its duration (focus-move).
    public let leavingDurationRatio: Double?
    /// The spring to use where the movement must not pass its end (a sheet at its full detent).
    public let criticalSpring: PrismataSpring?
    init(id: String, category: String, duration: Double, frames: [PrismataFrame], spring: PrismataSpring? = nil, reduced: String, material: String, signature: String, timing: PrismataTiming, bend: [PrismataBendTrack] = [], tint: [Double] = [], depth: [String] = [], groove: String? = nil, loops: Bool = false, neverOvershoots: Bool = false, stagger: PrismataStagger? = nil, arrival: String? = nil, parts: [PrismataMotionPart] = [], leavingDurationRatio: Double? = nil, criticalSpring: PrismataSpring? = nil) {
        self.id = id; self.category = category; self.duration = duration; self.frames = frames; self.spring = spring; self.reduced = reduced; self.material = material; self.signature = signature; self.timing = timing
        self.bend = bend; self.tint = tint; self.depth = depth; self.groove = groove; self.loops = loops; self.neverOvershoots = neverOvershoots; self.stagger = stagger; self.arrival = arrival; self.parts = parts; self.leavingDurationRatio = leavingDurationRatio; self.criticalSpring = criticalSpring
    }
}
public enum PrismataEdge: String, Sendable { case left, right, top, bottom }
public struct PrismataPresetVariant: Hashable, Sendable {
    public let from: PrismataEdge?, softFlow, anchored: Bool?, frames: [PrismataFrame]
    init(from: PrismataEdge? = nil, softFlow: Bool? = nil, anchored: Bool? = nil, frames: [PrismataFrame]) { self.from = from; self.softFlow = softFlow; self.anchored = anchored; self.frames = frames }
}
public struct PrismataPreset: Hashable, Sendable {
    public let id: String, duration: Double, easing: PrismataEase, spring: PrismataSpring, variants: [PrismataPresetVariant]
}

// MARK: Components

/// How the material answers a state.
public enum PrismataStateFamily: String, CaseIterable, Sendable { case rest, convex, dipped, held, quiet, signal, focus, lift, content, raised }
/// What a component or part is to assistive technology. Each register maps it to its system.
public enum PrismataRole: String, CaseIterable, Sendable { case action, chart, choice, container, display, media, navigation, overlay, range, status, textEntry = "text-entry", toggle }
public enum PrismataDirection: String, Sendable { case layer, row, column, stack }
/// A sub-element a state brings, and how the component makes room for it (c67pj). `size` and `gap` are
/// paths into the record; `enter` and `exit` are the recipes that open and close the room.
public struct PrismataGrowth: Hashable, Sendable {
    public let state: String, pattern: String?, subElement: String?, axis: String, side: String?, size: String?, gap: String?, enter: String?, exit: String?
    /// Milliseconds the sub-element stays once `enter` has settled, before `exit` plays; nil when something else ends the state.
    public let holdMs: Int?
    /// `at-once`: a label that changes with the state changes as the movement begins, with no cross-fade.
    public let label: String?
    init(state: String, pattern: String? = nil, subElement: String? = nil, axis: String, side: String? = nil, size: String? = nil, gap: String? = nil, enter: String? = nil, exit: String? = nil, holdMs: Int? = nil, label: String? = nil) {
        self.state = state; self.pattern = pattern; self.subElement = subElement; self.axis = axis; self.side = side; self.size = size; self.gap = gap; self.enter = enter; self.exit = exit; self.holdMs = holdMs; self.label = label
    }
}
/// A change that follows an input with no timing of its own (Meridian, 25 December 2026): the app bar
/// loses a point of height for each point scrolled, from one state's size to the other's.
public struct PrismataFollow: Hashable, Sendable {
    public let input: String, from: String, to: String
    /// The component's height in points at the start of the distance, and at its end.
    public let fromHeight: Double, toHeight: Double
    /// Points of the input over which the change completes: the difference between the two heights.
    public let distance: Double
    /// The type step of the component's title at the start of the distance and at its end, where it has one.
    public let fromTitle: String?, toTitle: String?
    public let says: String, reduced: String
    /// What the component's title does over the same distance, where it has one.
    public let title: String?
    init(input: String, from: String, to: String, fromHeight: Double, toHeight: Double, distance: Double, fromTitle: String? = nil, toTitle: String? = nil, says: String, reduced: String, title: String? = nil) {
        self.input = input; self.from = from; self.to = to; self.fromHeight = fromHeight; self.toHeight = toHeight; self.distance = distance
        self.fromTitle = fromTitle; self.toTitle = toTitle; self.says = says; self.reduced = reduced; self.title = title
    }
}
/// How a component takes width: the sizing contract's kinds (`Prismata.sizing`, Meridian 22 December 2026).
public enum PrismataSizingKind: String, Sendable { case hug, fill, fixed, ratio, container, none }
/// What a component does with less than its minimum.
public enum PrismataBelowMinimum: String, Sendable { case stack, wrap, collapse, scroll, reflow, select, simplify, truncate, grow, shrink }
/// The step between a component's parts once its rule has rearranged them (`Prismata.steps`; RS-1, Meridian
/// 26 December 2026). `relationship` is a stacking component whose step is that of the parts that stack:
/// `group` for actions under their text, `item` for things of a kind, `bound` for a line under what it belongs to.
public enum PrismataStep: String, Sendable { case bound, item, group, section, region, relationship }
/// A component's sizing: its kind, its rule below its minimum, the step between the parts that rule
/// rearranges, and the names of its minimum and maximum in
/// `Prismata.sizing.min` and `Prismata.sizing.max`. A library follows it and adds no sizing rule of its own.
public struct PrismataSizing: Hashable, Sendable {
    public let kind: PrismataSizingKind, below: PrismataBelowMinimum?, between: PrismataStep?
    public let min, max, exception: String?
    /// Where a container puts each child, such as `shortest-column` for masonry.
    public let placement: String?
    init(kind: PrismataSizingKind, below: PrismataBelowMinimum? = nil, between: PrismataStep? = nil, min: String? = nil, max: String? = nil, exception: String? = nil, placement: String? = nil) {
        self.kind = kind; self.below = below; self.between = between; self.min = min; self.max = max; self.exception = exception; self.placement = placement
    }
}
public struct PrismataPart: Hashable, Sendable {
    /// The part's name with those of the parts it lies in, joined by "/".
    public let path: String, kind, pattern, variant, component, type, surface, level, form: String?
    public let role: PrismataRole?, repeats: Int?, when: [String], geometry: [String: String]
    /// The part's own drawn numbers in pt, by name: iconSize, width, height, size, stroke. They are not tokens.
    public let layout: [String: Double]
    /// The size of the icon this part draws, in pt, where the drawing gives it one.
    public var iconSize: Double? { layout["iconSize"] }
    init(path: String, kind: String? = nil, pattern: String? = nil, variant: String? = nil, component: String? = nil, type: String? = nil, surface: String? = nil, level: String? = nil, form: String? = nil, role: PrismataRole? = nil, repeats: Int? = nil, when: [String] = [], geometry: [String: String] = [:], layout: [String: Double] = [:]) {
        self.path = path; self.kind = kind; self.pattern = pattern; self.variant = variant; self.component = component; self.type = type; self.surface = surface; self.level = level; self.form = form; self.role = role; self.repeats = repeats; self.when = when; self.geometry = geometry; self.layout = layout
    }
}
public struct PrismataPartChange: Hashable, Sendable {
    public let part: String, family: PrismataStateFamily?, signal: PrismataSignal?, selected, hidden, appears: Bool, at: String?
    init(part: String, family: PrismataStateFamily? = nil, signal: PrismataSignal? = nil, selected: Bool = false, hidden: Bool = false, appears: Bool = false, at: String? = nil) {
        self.part = part; self.family = family; self.signal = signal; self.selected = selected; self.hidden = hidden; self.appears = appears; self.at = at
    }
}
public struct PrismataState: Hashable, Sendable {
    public let name: String, family: PrismataStateFamily, changes: [PrismataPartChange]
    init(name: String, family: PrismataStateFamily, changes: [PrismataPartChange] = []) { self.name = name; self.family = family; self.changes = changes }
}
public protocol PrismataComponent {
    static var id: String { get }
    static var name: String { get }
    static var category: String { get }
    static var role: PrismataRole { get }
    static var direction: PrismataDirection { get }
    static var sizing: PrismataSizing { get }
    static var grows: [PrismataGrowth] { get }
    static var parts: [PrismataPart] { get }
    static var states: [PrismataState] { get }
    static var motion: [PrismataRecipe] { get }
    static var presets: [PrismataPreset] { get }
    /// What the component follows, if anything; nil for nearly all.
    static var follows: PrismataFollow? { get }
}
public extension PrismataComponent { static var follows: PrismataFollow? { nil } }
