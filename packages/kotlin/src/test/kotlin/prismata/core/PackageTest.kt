package prismata.core

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

/** The package as a library reads it: the typed values load, every icon is there, and every file opens. */
class PackageTest {
    @Test
    fun `the window-edge floor is the nest floor in both densities`() {
        assertEquals(PrismataLength(16.0), Prismata.floors.comfortable.window)
        assertEquals(PrismataLength(8.0), Prismata.floors.compact.window)
        assertEquals(Prismata.floors.comfortable.nest, Prismata.floors.comfortable.window)
        assertEquals(Prismata.floors.compact.nest, Prismata.floors.compact.window)
    }

    @Test
    fun `every icon is in the set under its own id`() {
        assertEquals(PrismataIcons.COUNT, PrismataIcons.all.size)
        assertTrue(PrismataIcons.COUNT > 1000)
        for ((id, icon) in PrismataIcons.all) {
            assertEquals(id, icon.id)
            assertTrue(icon.stroke.isNotEmpty() || icon.fill.isNotEmpty(), id)
            icon.small?.let { assertNotNull(PrismataIcons[it], "$id names $it for 16pt") }
        }
    }

    @Test
    fun `every file the package names opens`() {
        val single = listOf(
            PrismataAssets.MANROPE_LICENCE, PrismataAssets.LUCIDE_LICENCE, PrismataAssets.GRAIN, PrismataAssets.STATES,
            PrismataAssets.SURFACES, PrismataAssets.SURFACE_RECIPES, PrismataAssets.MOTION_RECIPES,
            PrismataAssets.NATIVE_RECIPES, PrismataAssets.HAPTICS, PrismataAssets.PRESETS, PrismataAssets.GEOMETRY,
            PrismataAssets.SOUNDS,
        )
        for (path in single + PrismataAssets.CATALOGUE + PrismataAssets.COMPONENT_MODEL + PrismataAssets.REGISTERS) {
            assertTrue(PrismataAssets.text(path).isNotBlank(), path)
        }
        assertEquals(14, PrismataAssets.CATALOGUE.size)
        assertEquals(7, PrismataAssets.REGISTERS.size)
        val face = PrismataAssets.open(PrismataAssets.MANROPE).use { it.readBytes() }
        assertEquals(listOf<Byte>(0, 1, 0, 0), face.take(4))
        assertTrue(PrismataAssets.text(PrismataAssets.MANROPE_LICENCE).contains("SIL OPEN FONT LICENSE"))
        assertTrue(PrismataAssets.text(PrismataAssets.LUCIDE_LICENCE).startsWith("ISC License"))
    }

    @Test
    fun `the version is core's`() {
        assertTrue(Regex("""\d+\.\d+\.\d+""").matches(Prismata.version))
    }
}
