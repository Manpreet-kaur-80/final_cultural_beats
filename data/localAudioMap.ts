
// Map from audioKey = local audio file (require) //
// Keys here MUST match the "audioKey" in beats.json //

export const LOCAL_AUDIO_MAP: Record<string, any> = {
  african: require("../assets/audio/African/african.mp3"),
  folk_dance: require("../assets/audio/African/folk-dance.mp3"),

  american_flute: require("../assets/audio/American/american-flute.mp3"),
  american_heart: require("../assets/audio/American/american-heart.mp3"),

  dubia_flute: require("../assets/audio/Arabic/dubia_flute.mp3"),

  nhac_jazz: require("../assets/audio/chinese/nhac-jazz.mp3"),

  punjabi_dhol: require("../assets/audio/indian_classical/punjabi-dhol.mp3"),
  sun_rise: require("../assets/audio/indian_classical/sun-rise.mp3"),
  tabla_rhythm: require("../assets/audio/indian_classical/tabla-rhythm.mp3"),

  jiggle: require("../assets/audio/russian/jiggle.mp3"),
  russian_folk: require("../assets/audio/russian/russian-folk.mp3")
};
