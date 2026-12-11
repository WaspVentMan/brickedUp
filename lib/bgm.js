let ambient = [
    "KAB1_174_AmenBreak_Cut_01_NoStab_Fortified_Wide.mp3",
    "KAB1_174_AmenBreak_Cut_02_Fortified_Wide.mp3",
    "KAB1_174_AmenBreak_Cut_03_Fortified_Wide.mp3",
    "KAB1_174_AmenBreak_Cut_04_Fortified_Wide.mp3"
]

let songs = [
    "badTripA.mp3",
    "badTripB.mp3",
    "mountain.mp3",
    "plainsSongA.mp3",
    "plainsSongB.mp3",
    "forest.mp3",
    "hilltopA.mp3",
    "hilltopB.mp3",
    "detune.mp3",
    "flats.mp3",
]

let newsong = randomListItem(songs).join("")

let activeMusic = new Audio(`audio/music/distant/${newsong}`)

let lastplayed = []

let activeAmbient = ""

function startTheMusic(){
    let newambient = randomListItem(ambient).join("")
    let newsong = randomListItem(songs).join("")

    activeAmbient = new Audio(`audio/ambient/${newambient}`)
    activeMusic = new Audio(`audio/music/distant/${newsong}`)

    activeAmbient.volume = 0.4
    activeMusic.volume = 1
    
    activeAmbient.play()
    activeMusic.play()
}

function doMusicShit(){
    activeAmbient.volume = 0.4

    if (activeAmbient.currentTime >= activeAmbient.duration){
        let newsong = randomListItem(ambient).join("")

        //chatMessage(`Playing ${newsong}`)
        
        activeAmbient.src = `audio/ambient/${newsong}`

        activeAmbient.currentTime = 0
        activeAmbient.play()
    }

    if (activeMusic.currentTime >= activeMusic.duration){
        let newsong = randomListItem(songs).join("")

        //chatMessage(`Playing ${newsong}`)
        
        activeMusic.src = `audio/music/distant/${newsong}`

        activeMusic.currentTime = 0
        activeMusic.play()
    }
}