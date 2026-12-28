// Prismata 5.20.0. Written by tools/build-kotlin.mjs. Do not edit.

package prismata.core

import java.io.InputStream

/**
 * Core's files that a library bundles, as resources of this package. Each path is relative to the
 * package's resource folder (/prismata/core/); [open] reads one. They are the same files core's other packages carry.
 */
public object PrismataAssets {
    /** Manrope, Prismata's typeface, as the TrueType file an application loads. */
    public const val MANROPE: String = "fonts/Manrope.ttf"

    /** Manrope's licence (the SIL Open Font License), which travels with the file. */
    public const val MANROPE_LICENCE: String = "fonts/Manrope-LICENSE.txt"

    /** Lucide's licence (ISC), which travels with the icons drawn from Lucide. */
    public const val LUCIDE_LICENCE: String = "licenses/lucide-LICENSE.txt"

    /** Frost's grain, as core describes it: an SVG turbulence filter. */
    public const val GRAIN: String = "grain.svg"

    /** The resolved control states, per palette, mode and state, as JSON. */
    public const val STATES: String = "states.json"

    /** The surfaces and what each is for, as JSON. */
    public const val SURFACES: String = "surfaces.json"

    /** The surface recipes, as JSON. */
    public const val SURFACE_RECIPES: String = "surface-recipes.json"

    /** The motion recipes, as JSON. */
    public const val MOTION_RECIPES: String = "motion-recipes.json"

    /** The motion recipes for platforms that do not run CSS, as JSON. */
    public const val NATIVE_RECIPES: String = "native-recipes.json"

    /** The haptic patterns, as JSON. */
    public const val HAPTICS: String = "haptics.json"

    /** The presets, as JSON. */
    public const val PRESETS: String = "presets.json"

    /** The geometry tokens, as JSON. */
    public const val GEOMETRY: String = "geometry.json"

    /** The sound libraries' description, as JSON. The recordings are not in this package. */
    public const val SOUNDS: String = "sounds.json"

    /** The component catalogue: one JSON file per category, in core's order, under `catalogue/`. */
    public val CATALOGUE: List<String> = listOf(
        "catalogue/01-layout.json",
        "catalogue/02-navigation.json",
        "catalogue/03-actions.json",
        "catalogue/04-inputs.json",
        "catalogue/05-data-display.json",
        "catalogue/06-feedback.json",
        "catalogue/07-overlays.json",
        "catalogue/08-typography.json",
        "catalogue/09-utility.json",
        "catalogue/10-charts.json",
        "catalogue/11-media.json",
        "catalogue/12-commerce.json",
        "catalogue/13-screens.json",
        "catalogue/14-blocks.json",
    )

    /** The component model: its JSON files, under `components/`. */
    public val COMPONENT_MODEL: List<String> = listOf(
        "components/actions.json",
        "components/blocks.json",
        "components/charts.json",
        "components/commerce.json",
        "components/data-display.json",
        "components/feedback.json",
        "components/index.json",
        "components/inputs.json",
        "components/layout.json",
        "components/media.json",
        "components/navigation.json",
        "components/overlays.json",
        "components/patterns.json",
        "components/screens.json",
        "components/typography.json",
        "components/utility.json",
    )

    /** The platform registers: one JSON file per system, under `registers/`. */
    public val REGISTERS: List<String> = listOf(
        "registers/android.json",
        "registers/ios.json",
        "registers/linux.json",
        "registers/macos.json",
        "registers/tv.json",
        "registers/web.json",
        "registers/windows.json",
    )

    /** Opens one of the files above. The caller closes it. */
    public fun open(path: String): InputStream =
        // An absolute path: a minified application may move this class, and its files stay where they are.
        requireNotNull(PrismataAssets::class.java.getResourceAsStream("/prismata/core/$path")) { "prismata-core has no file $path" }

    /** Reads one of the files above as text. */
    public fun text(path: String): String = open(path).use { it.readBytes().toString(Charsets.UTF_8) }
}
