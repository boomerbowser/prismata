import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    kotlin("jvm") version "2.4.21"
}

group = "io.github.boomerbowser"
version = "5.19.0"

kotlin {
    // Plain Kotlin with no Android or Compose dependency, so Compose Multiplatform stays possible
    // (Prismata Compose PD-4). The bytecode is Java 11's, which an Android library at minSdk 26 reads.
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_11)
        allWarningsAsErrors.set(true)
    }
    explicitApi()
}

java {
    sourceCompatibility = JavaVersion.VERSION_11
    targetCompatibility = JavaVersion.VERSION_11
}

dependencies {
    testImplementation(kotlin("test"))
}

tasks.test {
    useJUnitPlatform()
}
