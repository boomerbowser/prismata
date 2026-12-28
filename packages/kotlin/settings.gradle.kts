// Prismata's core for Kotlin. Written by core's build (`node tools/build-kotlin.mjs`) from the
// repository's token data, which `tools/` builds from `baseline/record/`. Run that, never Gradle alone.
rootProject.name = "prismata-core"

dependencyResolutionManagement {
    repositories {
        mavenCentral()
    }
}
