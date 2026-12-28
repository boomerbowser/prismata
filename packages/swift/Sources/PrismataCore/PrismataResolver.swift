// Hand-written: a port of resolve() in packages/npm/assets/prismata.js, which stays the reference.
// tests/swift-core.test.mjs holds it to tokens/conformance/resolver.resolve.json. A number that
// changes there changes here, and the vectors say so.

import Foundation

public enum PrismataDensity: String, CaseIterable, Codable, Sendable { case comfortable, compact }
/// What lies behind a dialog.
public enum PrismataOverlay: String, CaseIterable, Codable, Sendable {
    case glimmer, reverie, oasis, aura, sky
    /// A Frost panel never sits on Reverie (R-21), so it takes Glimmer.
    public func behind(frost: Bool) -> PrismataOverlay { self == .reverie && frost ? .glimmer : self }
}

/// A palette of a product's own, with every role in both modes.
public struct PrismataCustomPalette: Hashable, Sendable {
    public var light, dark: PrismataRoles
    public init(light: PrismataRoles, dark: PrismataRoles) { self.light = light; self.dark = dark }
}

/// The settings a theme is resolved from. A value outside core's range is brought to its edge.
public struct PrismataPreferences: Hashable, Sendable {
    public static let atmosphereRange = 15.0...100, translucencyRange = 35.0...85, elevationRange = 60.0...150, radiusRange = 14.0...28, motionSpeedRange = 0.25...2.0

    public var palette = PrismataPalette(rawValue: Prismata.tokens.semantic.`default`.palette)!
    public var customPalette: PrismataCustomPalette?
    public var overlay = PrismataOverlay(rawValue: Prismata.tokens.semantic.`default`.overlay)!
    public var density = PrismataDensity(rawValue: Prismata.tokens.semantic.`default`.density)!
    public var atmosphere = Prismata.tokens.semantic.range.atmosphere
    public var translucency = Prismata.tokens.semantic.range.translucency
    public var elevation = Prismata.tokens.semantic.range.elevation
    public var radius = Prismata.tokens.semantic.range.radius
    public var motionSpeed = Prismata.tokens.semantic.range.motionSpeed
    /// Opaque paint in place of glass.
    public var reduced = Prismata.tokens.semantic.`default`.reduced
    public var reduceMotion = Prismata.tokens.semantic.`default`.reduceMotion
    public init() {}

    public var normalised: PrismataPreferences {
        func fit(_ v: Double, _ range: ClosedRange<Double>, _ standard: Double) -> Double { v.isFinite ? min(range.upperBound, max(range.lowerBound, v)) : standard }
        var p = self; let d = Prismata.tokens.semantic.range.self
        p.atmosphere = fit(atmosphere, Self.atmosphereRange, d.atmosphere); p.translucency = fit(translucency, Self.translucencyRange, d.translucency)
        p.elevation = fit(elevation, Self.elevationRange, d.elevation); p.radius = fit(radius, Self.radiusRange, d.radius)
        p.motionSpeed = fit(motionSpeed, Self.motionSpeedRange, d.motionSpeed)
        return p
    }
    /// A published duration at this speed, in ms, never past core's ceiling. Zero with reduced motion.
    public func duration(_ ms: Double) -> Double {
        guard !reduceMotion, ms.isFinite, ms > 0 else { return 0 }
        return (min(Prismata.tokens.primitive.duration.maxDuration.ms, ms / normalised.motionSpeed) * 100).rounded() / 100
    }
}

/// One shadow layer as the baseline paints it. A list is in paint order, the first layer beneath.
/// `sigma` is the Gaussian's. An inset layer starts at the shape's own edge, under any rim.
public struct PrismataPaintLayer: Hashable, Sendable {
    public var inset: Bool, x, y, sigma, spread: Double, colour: PrismataColor
    public init(inset: Bool, x: Double, y: Double, sigma: Double, spread: Double = 0, colour: PrismataColor) { self.inset = inset; self.x = x; self.y = y; self.sigma = sigma; self.spread = spread; self.colour = colour }
}
/// A gradient stop. Between stops, colour and alpha are mixed apart, as Sketch mixes them.
public struct PrismataColourStop: Hashable, Sendable {
    public let at: Double, colour: PrismataColor
    public init(at: Double, colour: PrismataColor) { self.at = at; self.colour = colour }
}
/// A control's shell in one state. Every state's list has the same slots, so two can be mixed layer by layer.
public struct PrismataStatePaint: Hashable, Sendable { public let layers: [PrismataPaintLayer], offset, lightOpacity, padSqueeze: Double }
public struct PrismataFloors: Hashable, Sendable { public let textEdge, textLine, edge, corner, gap, nest, beside, mark: Double }
public struct PrismataTypeStep: Hashable, Sendable { public let size, leading, tracking: Double }
/// An overlay's paint: `fills` from the bottom, over the scene blurred as `backdrop` says.
public struct PrismataOverlayPaint: Hashable, Sendable {
    public enum Backdrop: Sendable { case none, resin, frost }
    public let backdrop: Backdrop, fills: [PrismataColor], opacity: Double, grain, plastic: Bool
}

/// Everything a surface is painted with, for one set of preferences in one mode.
public struct PrismataResolved: Sendable {
    public let preferences: PrismataPreferences, mode: PrismataMode
    /// The palette's roles. Below 100 the atmosphere drains the lights: `decorative`, `companion`, `glow`.
    public let roles: PrismataRoles
    public let frostFill, resinFill, hazeFill, hazeOwnFill, stoneFill, plasticInactive: PrismataColor
    public let groundOne, groundTwo, groundGlow: PrismataColor
    public let edge, rim, dialogRim, shellRimLight, resinInnerLight: PrismataColor
    public let controlEdge, controlColour, controlLight: PrismataColor
    public let frostSigma, resinSigma, frostSaturation, resinSaturation, brightness, grainOpacity, hazeFeather, stoneFeather: Double
    public let shadows: [PrismataElevation: [PrismataPaintLayer]]
    /// The focus halo. The crisp core around the control is `roles.primary`.
    public let focus: [PrismataPaintLayer]
    public let rest, hover, pressed, loading: PrismataStatePaint
    public let convex, face, skeletonGlint: [PrismataColourStop], faceInner: [PrismataPaintLayer]
    /// The wash over a quiet or danger control, and the danger control's rim while hovered. Dark only.
    public let darkLift, dangerHoverRim: PrismataColor?
    public let selectedTint, skeletonBone: PrismataColor
    /// A hovered primary or secondary pad, and a finished checkout step's words (HP-1): the role mixed toward black in light mode.
    public let hoverPrimary, hoverSecondary, stepDoneInk: PrismataColor
    public let floors, smallFloors: PrismataFloors, fieldRim: Double
    public let frostThumb, resinThumb, scrollTrack, areaThumb, areaTrack: PrismataColor
    public let overlay: PrismataOverlayPaint

    public func ringArc(on variant: String? = nil) -> [PrismataColourStop] {
        let on = variant.flatMap { PrismataPaint.ringInkOn[$0] }
        return PrismataPaint.ringArc.map { PrismataColourStop(at: $0.at, colour: RGB(roles.named(on ?? $0.ink.role)).colour($0.ink.alpha ?? 1)) }
    }
    public func ringTrack(on variant: String? = nil) -> PrismataColor {
        if let on = variant.flatMap({ PrismataPaint.ringInkOn[$0] }) { return RGB(roles.named(on)).colour(PrismataPaint.ringInkTrackAlpha) }
        return PrismataPaint.ringTrack.role == "edge" ? edge : roles.named(PrismataPaint.ringTrack.role)
    }
    public func type(_ step: PrismataTextStep) -> PrismataTypeStep {
        let s = step.values, tight = preferences.density == .compact ? 0.92 : 1
        return PrismataTypeStep(size: (Prismata.tokens.semantic.typography.readingSize.pt * s.ratio * 100).rounded() / 100, leading: (s.leading * tight * 1000).rounded() / 1000, tracking: s.tracking)
    }
}
public enum PrismataTextStep: String, CaseIterable, Sendable {
    case display, title, heading, subheading, body, caption
    /// The step's weight on Manrope's axis, as the boards set it (weightOf in the baseline's builder).
    public var weight: Double {
        switch self {
        case .display, .title, .heading: return PrismataPaint.headingWeight
        case .subheading: return 600
        case .body, .caption: return PrismataPaint.bodyWeight
        }
    }
    var values: (ratio: Double, leading: Double, tracking: Double) {
        let s = Prismata.tokens.semantic.typography.scale.self
        switch self {
        case .display: return (s.display.ratio, s.display.leading, s.display.tracking.em)
        case .title: return (s.title.ratio, s.title.leading, s.title.tracking.em)
        case .heading: return (s.heading.ratio, s.heading.leading, s.heading.tracking.em)
        case .subheading: return (s.subheading.ratio, s.subheading.leading, s.subheading.tracking.em)
        case .body: return (s.body.ratio, s.body.leading, s.body.tracking.em)
        case .caption: return (s.caption.ratio, s.caption.leading, s.caption.tracking.em)
        }
    }
}

extension PrismataRoles {
    /// A role by the name the component model uses, such as "primary-soft".
    public subscript(role role: String) -> PrismataColor { named(role) }
    func named(_ role: String) -> PrismataColor {
        switch role {
        case "canvas": return canvas
        case "surface": return surface
        case "surface-alt": return surfaceAlt
        case "text": return text
        case "muted": return muted
        case "primary": return primary
        case "on-primary": return onPrimary
        case "primary-soft": return primarySoft
        case "on-primary-soft": return onPrimarySoft
        case "secondary": return secondary
        case "on-secondary": return onSecondary
        case "outline": return outline
        case "decorative": return decorative
        case "companion": return companion
        case "glow": return glow
        default: preconditionFailure("Prismata: no role \(role)")
        }
    }
}

/// Whole channels, 0 to 255, as the record rounds them.
struct RGB: Hashable {
    var r, g, b: Double
    init(_ r: Double, _ g: Double, _ b: Double) { self.r = r; self.g = g; self.b = b }
    init(_ c: PrismataColor) { self.init((c.red * 255).rounded(), (c.green * 255).rounded(), (c.blue * 255).rounded()) }
    static let black = RGB(0, 0, 0), white = RGB(255, 255, 255)
    func colour(_ alpha: Double) -> PrismataColor { PrismataColor(red: r / 255, green: g / 255, blue: b / 255, alpha: alpha) }
    func mixed(_ to: RGB, _ k: Double) -> RGB { RGB((r + (to.r - r) * k).rounded(), (g + (to.g - g) * k).rounded(), (b + (to.b - b) * k).rounded()) }

    private static func linear(_ v: Double) -> Double { let c = v / 255; return c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4) }
    private static func encoded(_ v: Double) -> Double { let e = v <= 0.0031308 ? 12.92 * v : 1.055 * pow(v, 1 / 2.4) - 0.055; return max(0, min(255, (e * 255).rounded())) }
    /// OKLab, by Ottosson's matrices.
    private var lab: (l: Double, a: Double, b: Double) {
        let R = Self.linear(r), G = Self.linear(g), B = Self.linear(b)
        let l = cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s = cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
        return (0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s)
    }
    var chroma: Double { hypot(lab.a, lab.b) }
    /// The same lightness with `keep` of the chroma.
    func drained(_ keep: Double) -> RGB {
        guard keep < 1 else { return self }
        let v = lab, a = v.a * keep, b = v.b * keep
        let l = pow(v.l + 0.3963377774 * a + 0.2158037573 * b, 3), m = pow(v.l - 0.1055613458 * a - 0.0638541728 * b, 3), s = pow(v.l - 0.0894841775 * a - 1.291485548 * b, 3)
        return RGB(Self.encoded(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), Self.encoded(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), Self.encoded(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s))
    }
}

public enum PrismataResolver {
    public static func resolve(_ preferences: PrismataPreferences = .init(), mode: PrismataMode) -> PrismataResolved {
        let s = preferences.normalised, dark = mode == .dark, e = s.elevation / 100
        let source = s.customPalette.map { dark ? $0.dark : $0.light } ?? s.palette.roles(mode)
        func alpha3(_ v: Double) -> Double { (v * 1000).rounded() / 1000 }
        func round4(_ v: Double) -> Double { (v * 10000).rounded() / 10000 }
        func tint(_ c: PrismataColor, _ a: Double) -> PrismataColor { RGB(c).colour(alpha3(a)) }

        // The atmosphere: the ground's lights fade, and every light and shade keeps a share of its chroma.
        let level = s.atmosphere, core = level * PrismataPaint.atmosphereFactor / 100, keep = level < 100 ? max(level / 100, PrismataPaint.atmosphereFloor) : 1
        var p = source
        if keep < 1 {
            p.decorative = RGB(source.decorative).drained(keep).colour(1); p.companion = RGB(source.companion).drained(keep).colour(1); p.glow = RGB(source.glow).drained(keep).colour(1)
        }

        // A shadow takes the palette's companion hue: it is coloured, and no deeper for it.
        let shadowInk = (dark ? RGB.black : RGB(39, 24, 68)).mixed(RGB(source.companion), dark ? 0.40 : 0.34).drained(keep)
        let contact = dark ? 0.50 : 0.15, cast = dark ? 0.55 : 0.18, highlight = RGB.white.colour(dark ? 0.17 : 0.85)
        func shade(_ i: PrismataInkRecipe) -> PrismataColor {
            func own(_ standard: Double) -> PrismataColor { shadowInk.colour(i.alpha ?? i.strength.map { round4(standard * $0) } ?? standard) }
            switch i.role {
            case "contact": return own(contact)
            case "cast": return own(cast)
            case "highlight": return i.alpha.map { RGB.white.colour($0) } ?? highlight
            default:
                let base = RGB(source.named(i.role))
                return i.toward.map { base.mixed($0 == "black" ? .black : .white, i.amount ?? 0) }.map { $0.drained(keep).colour(i.alpha ?? 1) } ?? base.drained(keep).colour(i.alpha ?? 1)
            }
        }
        /// A state's ink: a role as resolved, moved toward black, white or another role.
        func ink(_ i: PrismataInkRecipe) -> RGB {
            func named(_ role: String) -> RGB {
                switch role {
                case "rim": return .white
                case "shadow-contact", "shadow-cast": return shadowInk
                default: return RGB(p.named(role))
                }
            }
            let base = named(i.role)
            guard let to = i.toward else { return base }
            return base.mixed(to == "black" ? .black : to == "white" ? .white : named(to), i.amount ?? 0)
        }
        func painted(_ l: PrismataLayerRecipe, scale k: Double = 1, colour: PrismataColor) -> PrismataPaintLayer {
            l.inset ? PrismataPaintLayer(inset: true, x: l.x, y: l.y, sigma: l.blur * PrismataPaint.innerSigma, colour: colour)
                : PrismataPaintLayer(inset: false, x: l.x * k, y: l.y * k, sigma: l.blur * k / 2, colour: colour)
        }
        var shadows: [PrismataElevation: [PrismataPaintLayer]] = [:]
        for (name, recipe) in PrismataPaint.elevation { shadows[name] = recipe[mode].map { painted($0, scale: e, colour: shade($0.ink)) } }

        // Neutral palettes bulge and dip harder in dark, or the direction of the light is all that tells them apart.
        let neutral = dark && (s.customPalette.map { RGB($0.light.primary).chroma <= PrismataPaint.neutralChroma } ?? PrismataPaint.neutralPalettes.contains(s.palette))
        func boosted(_ layers: [PrismataPaintLayer], _ on: Bool) -> [PrismataPaintLayer] {
            guard neutral, on else { return layers }
            return layers.map { var l = $0; l.colour = PrismataColor(red: l.colour.red, green: l.colour.green, blue: l.colour.blue, alpha: min(1, l.colour.alpha * PrismataPaint.neutralBoost)); return l }
        }
        func stateLayers(_ recipe: PrismataStateRecipe) -> [PrismataPaintLayer] {
            let base = PrismataPaint.elevation[recipe.base]![mode], standard = Prismata.tokens.semantic.range.elevation / 100
            var out: [PrismataPaintLayer] = []
            for inset in [false, true] {
                let rule = inset ? recipe.inner : recipe.outer
                for (i, l) in base.filter({ $0.inset == inset }).enumerated() where rule.keep?.contains(i) ?? true {
                    var layer = painted(l, scale: e, colour: shade(l.ink)); let c = layer.colour
                    layer.colour = PrismataColor(red: c.red, green: c.green, blue: c.blue, alpha: min(1, c.alpha * rule.alphaScale[mode]))
                    if !inset { layer.y *= rule.yScale; layer.sigma *= rule.blurScale }
                    out.append(layer)
                }
            }
            return out + recipe.add[mode].map { painted($0, scale: e / standard, colour: ink($0.ink).colour($0.ink.alpha ?? 1)) }
        }
        let recipes: [(PrismataStateRecipe, String)] = [(PrismataPaint.rest, "default"), (PrismataPaint.hover, "hover"), (PrismataPaint.pressed, "pressed"), (PrismataPaint.loading, "loading")]
        let lists = aligned(recipes.map { boosted(stateLayers($0.0), PrismataPaint.neutralStates.contains($0.1)) })
        let states = zip(recipes, lists).map { PrismataStatePaint(layers: $1, offset: $0.0.offset, lightOpacity: $0.0.lightOpacity, padSqueeze: $0.0.padSqueeze) }
        func stops(_ v: [PrismataInkStop]) -> [PrismataColourStop] { v.map { PrismataColourStop(at: $0.at, colour: ink($0.ink).colour($0.ink.alpha ?? 1)) } }

        // The focus halo: four feathers of the primary, then two layers that lift the control.
        let feathers = dark ? [0.56, 0.38, 0.22, 0.11] : [0.46, 0.30, 0.17, 0.08]
        let halo: [PrismataPaintLayer] = zip([(6.0, 1.0), (16, 3), (30, 6), (54, 11)], feathers).map { PrismataPaintLayer(inset: false, x: 0, y: 0, sigma: $0.0 / 2, spread: $0.1, colour: tint(p.primary, $1)) }
        let lift = [PrismataPaintLayer(inset: false, x: 0, y: 8, sigma: 9, colour: tint(p.primary, feathers[1])), PrismataPaintLayer(inset: false, x: 0, y: 22, sigma: 20, colour: tint(p.decorative, 0.27))]

        let M = Prismata.tokens.primitive.material.self, frostAlpha = min(0.94, s.translucency / 100 + 0.1), stoneAlpha = dark ? M.labelVeilDark : M.labelVeil
        func fill(_ c: PrismataColor, _ a: Double) -> PrismataColor { s.reduced ? c : tint(c, a) }
        let floorSet = floors(s.density)
        return PrismataResolved(
            preferences: s, mode: mode, roles: p,
            frostFill: fill(p.surface, frostAlpha), resinFill: fill(p.surface, M.glassOpacity), hazeFill: fill(p.surface, M.contentOpacity), hazeOwnFill: fill(p.primarySoft, M.contentOpacity), stoneFill: fill(p.surface, stoneAlpha),
            plasticInactive: dark ? M.plasticInactive.dark : M.plasticInactive.light,
            groundOne: tint(source.decorative, core * (dark ? 0.29 : 0.24)), groundTwo: tint(source.companion, core * (dark ? 0.23 : 0.19)), groundGlow: tint(source.glow, core * (dark ? 0.18 : 0.14)),
            edge: tint(p.outline, dark ? 0.34 : 0.25), rim: highlight, dialogRim: dark ? RGB.white.colour(0.4) : highlight,
            shellRimLight: PrismataPaint.elevation[.float]![mode].first { $0.inset }.map { shade($0.ink) } ?? highlight,
            resinInnerLight: dark ? ink(PrismataPaint.darkInnerLight).colour(1) : RGB.white.colour(1),
            controlEdge: tint(p.outline, 0.18), controlColour: RGB(p.decorative).colour(dark ? 0.07 : 0.084), controlLight: RGB(p.glow).colour(dark ? 0.098 : 0.126),
            frostSigma: s.reduced ? 0 : M.frostBlur.pt, resinSigma: s.reduced ? 0 : M.glassBlur.pt, frostSaturation: M.frostSaturation / 100, resinSaturation: M.glassSaturation / 100,
            brightness: s.reduced ? 1 : dark ? M.glassBrightness.dark : M.glassBrightness.light, grainOpacity: s.reduced ? 0 : M.grainOpacity, hazeFeather: s.reduced ? 0 : M.contentFeather.pt, stoneFeather: s.reduced ? 0 : M.stoneFeather.pt,
            shadows: shadows, focus: halo + lift,
            rest: states[0], hover: states[1], pressed: states[2], loading: states[3],
            convex: stops(PrismataPaint.convex[mode]), face: stops(PrismataPaint.face[mode]), skeletonGlint: stops(PrismataPaint.skeletonGlint[mode]),
            faceInner: boosted(PrismataPaint.faceInner[mode].map { painted($0, colour: ink($0.ink).colour($0.ink.alpha ?? 1)) }, true),
            darkLift: dark ? PrismataPaint.darkLift : nil, dangerHoverRim: dark ? PrismataSignal.danger.pair(.dark).ink : nil,
            selectedTint: ink(PrismataPaint.selectedTint[mode]).colour(PrismataPaint.selectedTint[mode].alpha ?? 1), skeletonBone: ink(PrismataPaint.skeletonBone[mode]).colour(1),
            hoverPrimary: ink(PrismataPaint.hoverPrimary[mode]).colour(1), hoverSecondary: ink(PrismataPaint.hoverSecondary[mode]).colour(1), stepDoneInk: ink(PrismataPaint.hoverPrimary[mode]).colour(1),
            floors: floorSet.0, smallFloors: floorSet.1, fieldRim: s.density == .compact ? Prismata.floors.fieldRim.compact.pt : Prismata.floors.fieldRim.comfortable.pt,
            frostThumb: fill(p.text, 0.55), resinThumb: fill(p.primary, 0.80), scrollTrack: s.reduced ? p.surfaceAlt : tint(p.outline, 0.12),
            areaThumb: fill(p.muted, 0.60), areaTrack: s.reduced ? p.surfaceAlt : tint(p.muted, 0.16),
            overlay: overlay(s, p, frostAlpha: frostAlpha, stoneAlpha: stoneAlpha))
    }

    /// Puts several lists on one set of slots. A list without a slot's layer gets another's, clear.
    static func aligned(_ lists: [[PrismataPaintLayer]]) -> [[PrismataPaintLayer]] {
        struct Slot: Hashable { let inset: Bool, x, y, sigma: Double, copy: Int }
        func keyed(_ list: [PrismataPaintLayer]) -> [(Slot, PrismataPaintLayer)] {
            var seen: [Slot: Int] = [:]; func r(_ v: Double) -> Double { (v * 10000).rounded() / 10000 }
            return list.map { l in let g = Slot(inset: l.inset, x: r(l.x), y: r(l.y), sigma: r(l.sigma), copy: 0); seen[g, default: 0] += 1; return (Slot(inset: g.inset, x: g.x, y: g.y, sigma: g.sigma, copy: seen[g]!), l) }
        }
        var slots: [(Slot, PrismataPaintLayer)] = []
        for list in lists { var at = -1
            for (key, l) in keyed(list) {
                var i = slots.firstIndex { $0.0 == key } ?? -1
                if i < 0 { i = at + 1; var clear = l; clear.colour = PrismataColor(red: l.colour.red, green: l.colour.green, blue: l.colour.blue, alpha: 0); slots.insert((key, clear), at: i) }
                at = max(at, i)
            }
        }
        return lists.map { list in let mine = Dictionary(keyed(list), uniquingKeysWith: { a, _ in a }); return slots.map { mine[$0.0] ?? $0.1 } }
    }

    /// The paint behind a dialog. With `reduced`, one colour over the scene and no blur.
    static func overlay(_ s: PrismataPreferences, _ p: PrismataRoles, frostAlpha: Double, stoneAlpha: Double) -> PrismataOverlayPaint {
        let O = Prismata.tokens.semantic.overlay.self, M = Prismata.tokens.primitive.material.self, surface = RGB(p.surface), mirage = RGB(M.mirageColor)
        func r3(_ v: Double) -> Double { (v * 1000).rounded() / 1000 }
        let dim = M.mirageOpacity * O.glimmer.dim
        if s.overlay == .sky { return PrismataOverlayPaint(backdrop: .none, fills: [], opacity: O.sky.opacity, grain: false, plastic: true) }
        if s.reduced {
            let steps: [(RGB, Double)]
            switch s.overlay {
            case .glimmer: steps = [(mirage, dim), (surface, M.glassOpacity)]
            case .reverie: steps = [(surface, frostAlpha)]
            case .oasis: steps = [(surface, M.contentOpacity)]
            default: steps = [(surface, stoneAlpha)]
            }
            var c = RGB(p.canvas)
            for (to, a) in steps { c = RGB(c.r * (1 - a) + to.r * a, c.g * (1 - a) + to.g * a, c.b * (1 - a) + to.b * a) }
            return PrismataOverlayPaint(backdrop: .none, fills: [RGB(c.r.rounded(), c.g.rounded(), c.b.rounded()).colour(O.accessible.opacity)], opacity: 1, grain: false, plastic: false)
        }
        switch s.overlay {
        case .glimmer: return PrismataOverlayPaint(backdrop: .resin, fills: [mirage.colour(r3(dim)), surface.colour(r3(M.glassOpacity))], opacity: 1, grain: false, plastic: false)
        case .reverie: return PrismataOverlayPaint(backdrop: .frost, fills: [surface.colour(r3(frostAlpha))], opacity: 1, grain: true, plastic: false)
        case .oasis: return PrismataOverlayPaint(backdrop: .none, fills: [surface.colour(r3(M.contentOpacity * O.oasis.opacity))], opacity: 1, grain: false, plastic: false)
        default: return PrismataOverlayPaint(backdrop: .none, fills: [surface.colour(r3(stoneAlpha))], opacity: 1, grain: false, plastic: false)
        }
    }

    static func floors(_ density: PrismataDensity) -> (PrismataFloors, PrismataFloors) {
        switch density {
        case .comfortable: let f = Prismata.floors.comfortable.self, s = f.small.self
            return (PrismataFloors(textEdge: f.textEdge.pt, textLine: f.textLine.pt, edge: f.edge.pt, corner: f.corner.pt, gap: f.gap.pt, nest: f.nest.pt, beside: f.beside.pt, mark: f.mark.pt),
                    PrismataFloors(textEdge: s.textEdge.pt, textLine: s.textLine.pt, edge: s.edge.pt, corner: s.corner.pt, gap: s.gap.pt, nest: s.nest.pt, beside: s.beside.pt, mark: s.mark.pt))
        case .compact: let f = Prismata.floors.compact.self, s = f.small.self
            return (PrismataFloors(textEdge: f.textEdge.pt, textLine: f.textLine.pt, edge: f.edge.pt, corner: f.corner.pt, gap: f.gap.pt, nest: f.nest.pt, beside: f.beside.pt, mark: f.mark.pt),
                    PrismataFloors(textEdge: s.textEdge.pt, textLine: s.textLine.pt, edge: s.edge.pt, corner: s.corner.pt, gap: s.gap.pt, nest: s.nest.pt, beside: s.beside.pt, mark: s.mark.pt))
        }
    }
}
