namespace SpriteKind {
    export const RivalCar = SpriteKind.create()
    export const RoadMarker = SpriteKind.create()
    export const NitroPad = SpriteKind.create()
}

let speed = 60
let maxSpeed = 165
let nitro = 100
let roadCenter = 80
let roadCurveDir = 1
let roadWidth = 46

// Grass background, 5 Shield Hearts & Visible Score
scene.setBackgroundColor(7)
info.setLife(5)
info.setScore(0)
info.changeScoreBy(1)
info.changeScoreBy(-1)

// Player Supercar Sprite (Red/White Racer)
let playerCar = sprites.create(img`
    . . . 2 2 2 2 2 2 . . .
    . . 2 2 1 1 1 1 2 2 . .
    . f 2 9 9 9 9 9 9 2 f .
    . f 2 9 8 8 8 8 9 2 f .
    . . 2 2 2 2 2 2 2 2 . .
    . . 2 1 2 2 2 2 1 2 . .
    . . 2 1 2 2 2 2 1 2 . .
    . f 2 2 2 2 2 2 2 2 f .
    . f 2 2 9 9 9 9 2 2 f .
    . . 2 2 2 2 2 2 2 2 . .
    . . . 4 4 . . 4 4 . . .
`, SpriteKind.Player)
playerCar.setPosition(80, 96)
playerCar.setStayInScreen(true)
playerCar.z = 10
playerCar.sayText("UP:GAS B:NITRO", 1800)

// Spawn scrolling asphalt road slices & rumble curbs
game.onUpdateInterval(60, function () {
    if (Math.percentChance(12)) {
        roadCurveDir = randint(-1, 1)
    }
    roadCenter = Math.clamp(48, 112, roadCenter + roadCurveDir * 2)

    let roadSlice = image.create(160, 10)
    roadSlice.fill(7)
    // Red outer rumble curbs
    roadSlice.fillRect(roadCenter - roadWidth - 4, 0, roadWidth * 2 + 8, 10, 2)
    // Dark asphalt surface
    roadSlice.fillRect(roadCenter - roadWidth, 0, roadWidth * 2, 10, 12)
    // Center dashed lane stripe
    if (Math.percentChance(50)) {
        roadSlice.fillRect(roadCenter - 1, 0, 2, 10, 1)
    }

    let strip = sprites.create(roadSlice, SpriteKind.RoadMarker)
    strip.setPosition(80, 0)
    strip.vy = speed + 40
    strip.z = 1
    strip.setFlag(SpriteFlag.AutoDestroy, true)
})

// Main Driving Physics: Acceleration, Braking, Steering & Wall Bounce
game.onUpdate(function () {
    // Built-in velocity steering (no deltaTime needed)
    let turnRate = Math.max(55, speed * 0.85)
    if (controller.left.isPressed()) {
        playerCar.vx = -turnRate
    } else if (controller.right.isPressed()) {
        playerCar.vx = turnRate
    } else {
        playerCar.vx = 0
    }

    // Throttle (Up or A) & Brake (Down)
    if (controller.up.isPressed() || controller.A.isPressed()) {
        speed = Math.min(maxSpeed, speed + 1.8)
    } else if (controller.down.isPressed()) {
        speed = Math.max(30, speed - 3.0)
    } else {
        speed = Math.max(55, speed - 0.8)
    }

    // Nitro Boost (Button B)
    if (controller.B.isPressed() && nitro > 2) {
        nitro += -1.5
        speed = Math.min(220, speed + 4.5)
        playerCar.startEffect(effects.fire, 80)
    } else {
        nitro = Math.min(100, nitro + 0.35)
    }

    // Keep car inside winding road curbs without getting stuck
    let leftWall = roadCenter - roadWidth + 6
    let rightWall = roadCenter + roadWidth - 6
    if (playerCar.x < leftWall) {
        playerCar.x = leftWall + 2
        speed = Math.max(45, speed - 8)
        scene.cameraShake(2, 80)
    } else if (playerCar.x > rightWall) {
        playerCar.x = rightWall - 2
        speed = Math.max(45, speed - 8)
        scene.cameraShake(2, 80)
    }
})

// Spawn Rival Traffic Cars
game.onUpdateInterval(1300, function () {
    let rival = sprites.create(img`
        . . . 8 8 8 8 8 8 . . .
        . . 8 8 1 1 1 1 8 8 . .
        . f 8 9 9 9 9 9 9 8 f .
        . f 8 9 1 1 1 1 9 8 f .
        . . 8 8 8 8 8 8 8 8 . .
        . . 8 5 8 8 8 8 5 8 . .
        . . 8 5 8 8 8 8 5 8 . .
        . f 8 8 8 8 8 8 8 8 f .
        . f 8 8 9 9 9 9 8 8 f .
        . . 8 8 8 8 8 8 8 8 . .
        . . . 2 2 . . 2 2 . . .
    `, SpriteKind.RivalCar)
    rival.setPosition(roadCenter + randint(-roadWidth + 12, roadWidth - 12), 0)
    rival.vy = Math.max(35, speed - randint(25, 55))
    rival.z = 8
    rival.setFlag(SpriteFlag.AutoDestroy, true)
})

// Spawn Glowing Cyan Nitro Recharge Pads
game.onUpdateInterval(3200, function () {
    let pad = sprites.create(img`
        . . 9 9 9 9 . .
        . 9 1 1 1 1 9 .
        9 1 9 1 1 9 1 9
        9 1 1 9 9 1 1 9
        . 9 1 1 1 1 9 .
        . . 9 9 9 9 . .
    `, SpriteKind.NitroPad)
    pad.setPosition(roadCenter + randint(-roadWidth + 14, roadWidth - 14), 0)
    pad.vy = speed + 20
    pad.z = 5
    pad.setFlag(SpriteFlag.AutoDestroy, true)
})

// Distance Score & Close-Call Overtake Check
game.onUpdateInterval(250, function () {
    info.changeScoreBy(Math.floor(speed / 30))

    for (let rival of sprites.allOfKind(SpriteKind.RivalCar)) {
        if (rival.z == 8 && rival.y > playerCar.y) {
            rival.z = 9
            if (Math.abs(rival.x - playerCar.x) <= 22) {
                info.changeScoreBy(25)
                music.baDing.play()
                playerCar.sayText("CLOSE CALL! +25", 700)
            } else {
                info.changeScoreBy(5)
            }
        }
    }
})

// Pick up Nitro Pad
sprites.onOverlap(SpriteKind.Player, SpriteKind.NitroPad, function (sprite, pad) {
    pad.destroy(effects.confetti, 150)
    nitro = 100
    info.changeScoreBy(15)
    music.powerUp.play()
    playerCar.sayText("MAX NITRO!", 700)
})

// Crash into Rival Car
sprites.onOverlap(SpriteKind.Player, SpriteKind.RivalCar, function (sprite, rival) {
    rival.destroy(effects.fire, 250)
    scene.cameraShake(5, 250)
    music.bigCrash.play()
    speed = 45
    info.changeLifeBy(-1)
})