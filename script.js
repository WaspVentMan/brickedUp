let player = {
    "catalyst": 1,
    "money": 0,
    "runs": 10,
    "quota": {
        "level": 1,
        "points": 0
    },
    "rerolls": 0,
    "infoRare": false,
    "upgradeCredits": 0,
    "mostPoints": 0,
    "bestRound": 0,
    "fastAnimations": false
} // quota requirement (q**5)*100

let module = {
    "bricks": [],
    "capacity": 3
}

let inventory = {
    "bricks": [],
    "capacity": 4
}

let shop = {
    "bricks": [],
    "capacity": 2
}

let bricks = [
    {
        "name": "Additive",
        "maxCost": 100,
        "sign": "+",
        "sign2": "",
        "unlock": -1,
        "allowDecimal": false,
        "penaltyDir": "down"
    },
    {
        "name": "Subtractive",
        "maxCost": 100,
        "sign": "-",
        "sign2": "",
        "unlock": -1,
        "allowDecimal": false,
        "penaltyDir": "down"
    },
    {
        "name": "Multiplicative",
        "maxCost": 1000,
        "sign": "x",
        "sign2": "",
        "unlock": 2,
        "allowDecimal": true,
        "penaltyDir": "down"
    },
    {
        "name": "Divisive",
        "maxCost": 1000,
        "sign": "/",
        "sign2": "",
        "unlock": 2,
        "allowDecimal": true,
        "penaltyDir": "up"
    },
    {
        "name": "Factorial",
        "maxCost": 1000,
        "sign": "+",
        "sign2": "!",
        "unlock": 3,
        "allowDecimal": false,
        "penaltyDir": "down"
    },
    {
        "name": "Catalyser",
        "maxCost": 1000,
        "sign": "Catalyst +",
        "sign2": "",
        "unlock": 3,
        "allowDecimal": false,
        "penaltyDir": "down",
        "onlyRunOnFullRun": true
    },
    {
        "name": "Simplified",
        "maxCost": 500,
        "sign": "1 SF x",
        "sign2": "",
        "unlock": 4,
        "allowDecimal": true,
        "penaltyDir": "down",
    },
    {
        "name": "Powered",
        "maxCost": 2000,
        "sign": "^",
        "sign2": "",
        "unlock": 6,
        "allowDecimal": true,
        "penaltyDir": "down",
        "raredebuff": 1
    }
]

let brickFunc = {
    "func": {
        "Additive": (value, power)=>{return value + power},
        "Subtractive": (value, power)=>{return value - power},
        "Multiplicative": (value, power)=>{return value * power},
        "Divisive": (value, power)=>{return value / power},
        "Factorial": (value, power)=>{return value + factorial(power)},
        "Catalyser": (value, power)=>{player.catalyst += power; return value},
        "Simplified": (value, power)=>{return parseFloat((value).toPrecision(1))*power},
        "Powered": (value, power)=>{return value ** power}
    },
    "power": {
        "Additive": (random)=>{return Math.floor(5 + random * 90)},
        "Subtractive": (random)=>{return -Math.floor(5 + random * 90)},
        "Multiplicative": (random)=>{return 1 + (random * 25)},
        "Divisive": (random)=>{return 0.5 / (1+(random*11))},
        "Factorial": (random)=>{return 4 + Math.round(random * 4)},
        "Catalyser": (random)=>{return 1 + Math.round(random * 16)},
        "Simplified": (random)=>{return 2 + (random * 50)},
        "Powered": (random)=>{return 1.1 + (random * 1)}
    }
}

let costs = {
    "shop": [0,0,0,0,10,50,100,500,1e3,1e4,1e5,1e6],
    "inventory": [0,0,0,0,5,10,25,50,100,500,1e3,1e4],
    "module": [0,0,0,100,1e4,1e6]
}

let meta = {
    "bestQuota": 0,
    "mostPoints": 0,
    "bestRound": 0,
    "shifts": 0,
    "shiftsComplete": 0,
    "shiftsInfinite": 0,
    "shiftsFailed": 0,
    "fastAnimations": false
}

try {
    let save = JSON.parse(localStorage.getItem("BRICKEDUPMETADATA"))
    if (save != null && save.length == undefined){
        meta = save
    }
} catch {}

if (meta.fastAnimations == undefined){
    meta.fastAnimations = false
}

if (meta.shiftsInfinite == undefined){
    meta.shiftsInfinite = 0
}

function rerollFormula(){
    return quotaFormula()/10 //((player.rerolls+1)**(2+(player.quota.level*(player.quota.level > 10?((player.quota.level/2)-4):1))))*10*player.quota.level
}

function quotaFormula(){
    return (player.quota.level**(3+(player.quota.level*(player.quota.level > 10?((player.quota.level/2)-4):1))))*100
}

function startRun(){
    player.catalyst = 1
    player.money = 0
    player.runs = 10
    player.quota.level = 1
    player.quota.points = 0
    player.rerolls = 0
    player.upgradeCredits = 0

    player.bestRound = 0
    player.mostPoints = 0

    module.bricks = []
    module.capacity = 3

    inventory.bricks = []
    inventory.capacity = 4

    shop.capacity = 4

    shop.bricks = [
        {
            "name": "Additive",
            "power": 10,
            "cost": 1,
            "allowDecimal": false,
            "sign": "+",
            "sign2": ""
        },
        {
            "name": "Subtractive",
            "power": -10,
            "cost": 2,
            "allowDecimal": false,
            "sign": "-",
            "sign2": ""
        },
        generateBrick(),
        generateBrick(true)
    ]

    if (meta.shifts == 0){
        document.querySelector(".UITutorial").style.display = "block"
    } else {
        dragArrow.allowed = true
    }

    document.querySelector(".gameOver").style.display = "none"
    document.querySelector(".title").style.display = "none"
    
    document.querySelector(".calculatingLeftWall").style.left = "-256px"
    document.querySelector(".calculatingRightWall").style.right = "-256px"

    document.querySelector(".shop").style.right = `-256px`
    document.querySelector(".info").style.right = `-256px`
    document.querySelector(".inventory").style.right = `0px`
    
    if (mobile){
        document.querySelector(".mobileInteractionLayer").style.display = "block"

        document.querySelector(".masterwindow").style.left = "0px"
        document.querySelector(".masterwindow").style.top = "0px"
    }

    playSound("audio/slide.mp3", 50)

    startTheMusic()

    renderState()
}

function continueRun(){
    let save = JSON.parse(localStorage.getItem("BRICKEDUPRUNDATA"))
    if (save == null || save.length != undefined){return}

    if (save.player.length != undefined){
        player = save.player[0]
    } else {
        player = save.player
    }

    if (save.modules.length != undefined){
        module = save.modules[0]
    } else {
        module = save.modules
    }

    if (save.inventory.length != undefined){
        inventory = save.inventory[0]
    } else {
        inventory = save.inventory
    }

    if (save.shop.length != undefined){
        shop = save.shop[0]
    } else {
        shop = save.shop
    }

    dragArrow.allowed = true

    document.querySelector(".gameOver").style.display = "none"
    document.querySelector(".title").style.display = "none"
    
    document.querySelector(".calculatingLeftWall").style.left = "-256px"
    document.querySelector(".calculatingRightWall").style.right = "-256px"
    
    if (mobile){
        document.querySelector(".mobileInteractionLayer").style.display = "block"

        document.querySelector(".masterwindow").style.left = "0px"
        document.querySelector(".masterwindow").style.top = "0px"
    }

    playSound("audio/slide.mp3", 50)

    startTheMusic()

    renderState()
}

function weightedRandom(){
    return Math.random() * (0.1*player.quota.level)
}

function calculateBricks(to = -1, full=false){
    let value = player.catalyst
    let last = {"name": "null", "count": 0}
    for (let x = 0; x < module.bricks.length; x++){
        if (module.bricks[x] != undefined){
            if (module.bricks[x].name == last.name){
                let penalty = -(last.count/5)
                if (module.bricks[x].penaltyDir == "up"){
                    penalty = (last.count/5)
                }

                if (module.bricks[x].onlyRunOnFullRun != true || full){
                    value = brickFunc.func[module.bricks[x].name](value, parseFloat(formatNumber(module.bricks[x].power*(1+penalty), 2, !module.bricks[x].allowDecimal)))
                }

                last.count++
            } else {
                if (module.bricks[x].onlyRunOnFullRun != true || full){
                    value = brickFunc.func[module.bricks[x].name](value, parseFloat(formatNumber(module.bricks[x].power, 2, !module.bricks[x].allowDecimal)))
                }
                last = {"name": module.bricks[x].name, "count": 1}
            }
        }
        if (x == to){break}
    }
    return Math.floor(value)
}

async function animatedCalculateBricks(){
    let xTop = 0

    document.querySelector(".calculatingBarrier").style.display = "block"

    document.querySelector(".mobileInteractionLayer").style.display = "none"
    
    document.querySelector(".calculatingRightWall").style.right = "0px"

    document.querySelector(".moduleScanner").style.bottom = "448px"
    document.querySelector(".moduleScannerRail").style.bottom = "0px"
    document.querySelector(".moduleScannerReciever").style.bottom = "0px"
    document.querySelector(".moduleScannerReciever2").style.top = "0px"

    for (let x = 0; x < 6; x++){
        document.querySelector(".multiScreen"+x).innerHTML = renderStrings([``,randomListItem(["FOCUS", "WORK", "EARN", "BUY", "REPEAT", "IMPROVE", "UNLOCK", "POWER"]),``], "screen")
        setTimeout(async ()=>{
            document.querySelector(".multiScreen"+x).innerHTML = renderStrings([renderDots(30, randomListItem(["#","=","-"])), renderDots(30, randomListItem(["#","=","-"])), renderDots(30, randomListItem(["#","=","-"]))], "screen")
            await wait(25)
            if (x < module.capacity && module.bricks[x] != undefined){
                document.querySelector(".multiScreen"+x).innerHTML = renderStrings([`#${renderDots(28, "-")}#`,`|${renderDots(7, " ")}UNKNOWN MODULE${renderDots(7, " ")}|`,`#${renderDots(28, "-")}#`], "screen")
            } else if (x < module.capacity){
                document.querySelector(".multiScreen"+x).innerHTML = renderStrings([`#${renderDots(28, "-")}#`,`|${renderDots(9, " ")}EMPTY SLOT${renderDots(9, " ")}|`,`#${renderDots(28, "-")}#`], "screen")
            } else {
                document.querySelector(".multiScreen"+x).innerHTML = renderStrings([`${renderDots(15, "\\")}${renderDots(15, "/")}`,`${renderDots(12, ">")}LOCKED${renderDots(12, "<")}`,`${renderDots(15, "/")}${renderDots(15, "\\")}`], "screen")
            }
        }, 50 + Math.floor(450*Math.random()))
    }

    playSound("audio/slide.mp3", 50)

    await wait(250)

    renderState()

    shake(4, 0.05, true)

    playSound("audio/hit.mp3")
    document.querySelector(".moduleScanner").innerHTML = renderString(player.catalyst + (player.catalyst==1?"pt":"pts"), "screen")

    document.querySelector(".moduleScannerFlash").style.bottom = 480-(64) + "px"

    document.querySelector(".moduleScannerFlash").style.display = "block"
    setTimeout(()=>{document.querySelector(".moduleScannerFlash").style.display = "none"}, 50)
    
    let last = {"name": "null", "count": 0}
    for (let x = 0; x < module.capacity; x++){
        if (module.bricks[x] != undefined){
            xTop = x

            if (meta.fastAnimations){
                await wait(50)
            } else {
                await wait(150)
            }

            document.querySelector(".moduleScanner").style.bottom = 512-((x+2)*64) + "px"
            document.querySelector(".moduleScannerFlash").style.bottom = 480-((x+2)*64) + "px"
            playSound("audio/slide.mp3", 50)

            await wait(250)

            shake(1, 0.05, true)

            playSound(`audio/score${x}.mp3`)

            document.querySelector(".moduleScannerFlash").style.display = "block"
            setTimeout(()=>{document.querySelector(".moduleScannerFlash").style.display = "none"}, 50)

            let penalty = false
            let power = module.bricks[x].power
            if (module.bricks[x].name == last.name){
                power *= (1-(module.bricks[x].penaltyDir == "up"?-(last.count/5):(last.count/5)))
                penalty = (last.count)*20
                last.count++
            } else {
                last = {"name": module.bricks[x].name, "count": 1}
            }

            unlockMedal(95399, penalty == 100)

            power = isFloat(power)&&module.bricks[x].allowDecimal?formatDecimal(power, 2):Math.floor(power)

            let value = formatNumber(calculateBricks(x), 2, true)
            setTimeout(async ()=>{
                document.querySelector(".multiScreen"+x).innerHTML = renderStrings([renderDots(30, randomListItem(["#","=","-"])), renderDots(30, randomListItem(["#","=","-"])), renderDots(30, randomListItem(["#","=","-"]))], "screen")
                await wait(25)
                let textWidth = [
                    12 + module.bricks[x].name.length,
                    2 + (module.bricks[x].sign + power + module.bricks[x].sign2 + (penalty==false?"":" ("+(isFloat(module.bricks[x].power)&&module.bricks[x].allowDecimal?formatDecimal(module.bricks[x].power, 2):Math.floor(module.bricks[x].power))+")")).length,
                    6 + (`${value}pts`).length
                ]
                document.querySelector(".multiScreen"+x).innerHTML = renderStrings([
                    `#${renderDots(Math.floor((30-textWidth[0])/2), "-")}< BRICK ${module.bricks[x].name.toUpperCase()} >${renderDots(Math.ceil((30-textWidth[0])/2), "-")}#`,
                    "|" + renderDots(Math.floor((30-textWidth[1])/2), " ") + module.bricks[x].sign + power + module.bricks[x].sign2 + (penalty==false?"":" ("+(isFloat(module.bricks[x].power)&&module.bricks[x].allowDecimal?formatDecimal(module.bricks[x].power, 2):Math.floor(module.bricks[x].power))+")") + renderDots(Math.ceil((30-textWidth[1])/2), " ") + "|",
                    `#${renderDots(Math.floor((30-textWidth[2])/2), "-")}< ${value}pts >${renderDots(Math.ceil((30-textWidth[2])/2), "-")}#`
                ], "screen")
            }, 0)
            document.querySelector(".moduleScanner").innerHTML = renderString(value+"pts", "screen")
        } else {
            if (meta.fastAnimations){
                await wait(50)
            } else {
                await wait(150)
            }

            document.querySelector(".moduleScanner").style.bottom = 512-((x+2)*64) + "px"
            document.querySelector(".moduleScannerFlash").style.bottom = 480-((x+2)*64) + "px"
            playSound("audio/slide.mp3", 50)

            await wait(250)

            shake(1, 0.05, true)

            playSound("audio/hit.mp3", 20)

            if (x < module.capacity){
                document.querySelector(".moduleScannerFlash").style.display = "block"
                setTimeout(()=>{document.querySelector(".moduleScannerFlash").style.display = "none"}, 50)
            }
        }
    }

    if (meta.fastAnimations){
        await wait(50)
    } else {
        await wait(150)
    }

    if (document.querySelector(".moduleScanner").style.bottom != "0px"){
        document.querySelector(".moduleScanner").style.bottom = "0px"
        playSound("audio/slide.mp3", 50)
    }

    await wait(250)

    document.querySelector(".moduleScanner").innerHTML = renderString("Processing...", "screen")
    let money = calculateBricks(-1, true)
    player.money += money
    player.quota.points += money

    if (money > player.bestRound){
        player.bestRound = money
    }

    if (player.money > player.mostPoints){
        player.mostPoints = player.money
    }

    shake(xTop==6?1:2, 0.05, true)

    playSound("audio/hit.mp3")

    renderState()

    if (meta.fastAnimations){
        await wait(100)
    } else {
        await wait(700)
    }

    document.querySelector(".moduleScanner").innerHTML = renderString("Complete!", "screen")

    let quotaPass = true

    if (player.runs != 0){
        playSound("audio/scored.mp3")

        localStorage.setItem("BRICKEDUPRUNDATA", JSON.stringify({"player": player, "modules": module, "inventory": inventory, "shop": shop}))

        dragArrow.allowed = true
    } else {
        quotaPass = await quotaCheck()
        renderState()
    }

    await wait(250)
    
    if (quotaPass){
        document.querySelector(".calculatingRightWall").style.right = "-512px"
    }

    document.querySelector(".moduleScanner").style.bottom = "1024px"
    document.querySelector(".moduleScannerRail").style.bottom = "512px"
    document.querySelector(".moduleScannerReciever").style.bottom = "-64px"
    document.querySelector(".moduleScannerReciever2").style.top = "-64px"

    playSound("audio/slide.mp3", 50)

    document.querySelector(".calculatingBarrier").style.display = "none"

    if (mobile && document.querySelector(".shop").style.right == "-256px" && document.querySelector(".info").style.right == "-256px"){
        document.querySelector(".mobileInteractionLayer").style.display = "block"
    }
}

async function wallTransition(toRun=()=>{}){
    document.querySelector(".calculatingBarrier").style.display = "block"

    document.querySelector(".mobileInteractionLayer").style.display = "none"

    document.querySelector(".calculatingRightWall").style.right = "0px"

    document.querySelector(".moduleScannerReciever").style.bottom = "0px"
    document.querySelector(".moduleScannerReciever2").style.top = "0px"
    
    for (let x = 0; x < 6; x++){
        document.querySelector(".multiScreen"+x).innerHTML = renderStrings([``,randomListItem(["FOCUS", "WORK", "EARN", "BUY", "REPEAT", "IMPROVE", "UNLOCK", "POWER"]),``], "screen")
        if (Math.random() > 0.75){continue}
        setTimeout(async ()=>{
            document.querySelector(".multiScreen"+x).innerHTML = renderStrings([renderDots(30, randomListItem(["#","=","-"])), renderDots(30, randomListItem(["#","=","-"])), renderDots(30, randomListItem(["#","=","-"]))], "screen")
            await wait(25)
            document.querySelector(".multiScreen"+x).innerHTML = renderStrings([``,randomListItem(["FOCUS", "WORK", "EARN", "BUY", "REPEAT", "IMPROVE", "UNLOCK", "POWER"]),``], "screen")
        }, 150 + Math.floor(550*Math.random()))
    }

    playSound("audio/slide.mp3", 50)

    await wait(250)

    playSound("audio/hit.mp3")
    shake(4, 0.05, true)

    if (meta.fastAnimations){
        await wait(100)
    } else {
        await wait(500)
    }

    toRun()
    
    document.querySelector(".calculatingRightWall").style.right = "-512px"

    document.querySelector(".moduleScannerReciever").style.bottom = "-64px"
    document.querySelector(".moduleScannerReciever2").style.top = "-64px"

    playSound("audio/slide.mp3", 50)

    document.querySelector(".calculatingBarrier").style.display = "none"

    if (mobile && document.querySelector(".shop").style.right == "-256px" && document.querySelector(".info").style.right == "-256px"){
        document.querySelector(".mobileInteractionLayer").style.display = "block"
    }
}

function generateBrick(forceRare=undefined){
    let brick = {"unlock": 1e200}

    while (brick.unlock > player.quota.level){brick = Object.assign({}, randomListItem(bricks))}

    let power = weightedRandom()
    brick.power = brickFunc.power[brick.name](power)
    brick.cost = 1+Math.floor((brick.maxCost*power)**((player.quota.level*(player.quota.level > 10?((player.quota.level/8)-0.75):0.5))))

    if ((Math.round(Math.random()*50) == 1 || forceRare == true) && forceRare != false){
        brick.rare = true
        if (brick.raredebuff != undefined){brick.power -= brick.raredebuff}
        if (brick.penaltyDir == "up"){
            brick.power /= 2
        } else {
            brick.power *= 2
        }
        if (brick.raredebuff != undefined){brick.power += brick.raredebuff}
    }

    return brick
}

function transferFromModule(index){
    if (inventory.bricks.length >= inventory.capacity){return}

    inventory.bricks.push(module.bricks[index])
    module.bricks.splice(index, 1)

    console.log(module.bricks)

    renderState()
}

function transferToModule(index){
    if (module.bricks.length >= module.capacity){return}

    module.bricks.push(inventory.bricks[index])
    inventory.bricks.splice(index, 1)

    renderState()
}

function deleteFromInventory(index){
    inventory.bricks.splice(index, 1)

    renderState()
}

function buyFromShop(index){
    if (inventory.bricks.length >= inventory.capacity){return}
    if (player.money < shop.bricks[index].cost){return}

    player.money -= shop.bricks[index].cost

    inventory.bricks.push(shop.bricks[index])
    shop.bricks[index] = undefined

    playSound(`audio/buy.mp3`)

    renderState()
}

function rerollShop(free = false){
    if (!free && player.rerolls >= 8){return}

    shop.bricks = []

    for (let x = 0; x < shop.capacity; x++){
        shop.bricks.push(generateBrick())
    }

    if (!free && player.rerolls >= 3){
        player.money -= rerollFormula()
        player.rerolls++
    }

    if (!free && player.rerolls < 3){
        player.rerolls++
    }

    renderState()
}

function checkState(){
    for (let x = 0; x < module.bricks.length; x++){
        if (module.bricks[x] == undefined){
            module.bricks.splice(x, 1)
        }
    }

    for (let x = 0; x < inventory.bricks.length; x++){
        if (inventory.bricks[x] == undefined){
            inventory.bricks.splice(x, 1)
        }
    }
}

function renderState(){
    checkState()

    document.querySelector(".moduleEquipped").innerHTML = ""

    let last = {"name": "null", "count": 0}
    for (let x = 0; x < 6; x++){
        if (x == module.capacity){
            document.querySelector(".moduleEquipped").innerHTML += `<div onmouseenter="if(player.money >= ${costs.module[x]}){this.style.backgroundImage = 'url(img/lockedSlotHover.png)'}" onmouseleave="this.style.backgroundImage = 'url(img/lockedSlot.png)'" onclick="if (player.money >= ${costs.module[x]}){player.money -= ${costs.module[x]}; playSound('audio/buy.mp3'); module.capacity++; renderState()}" style="background-image: url(img/lockedSlot.png);" class="brick">${renderStrings(["",costs.module[x]+"pts"], "screen")}</div>`
            continue
        }
        if (x >= module.capacity){
            document.querySelector(".moduleEquipped").innerHTML += `<div style="background-image: url(img/lockedSlot.png);" class="brick">${renderString("", "screenSmall")+renderStrings([costs.module[x]+"pts","Buy Prior Slot"], "screen")}</div>`
            continue
        }
        if (module.bricks[x] == undefined){
            document.querySelector(".moduleEquipped").innerHTML += `<div
            onmouseenter="this.style.backgroundImage = 'url(img/titleSlot.png)'"
            onmouseleave="this.style.backgroundImage = 'url(img/emptySlot.png)'"
            style="background-image: url(img/emptySlot.png);" class="brick"></div>`
            continue
        }

        let penalty = false
        let power = module.bricks[x].power
        if (module.bricks[x].name == last.name){
            power *= (1-(module.bricks[x].penaltyDir == "up"?-(last.count/5):(last.count/5)))
            penalty = (last.count)*20
            last.count++
        } else {
            last = {"name": module.bricks[x].name, "count": 1}
        }

        power = isFloat(power)&&module.bricks[x].allowDecimal?formatDecimal(power, 2):Math.floor(power)
        document.querySelector(".moduleEquipped").innerHTML += `<div
        onmouseenter="this.style.filter = 'brightness(150%)'"
        onmouseleave="this.style.filter = 'brightness(100%)'"
        style="${module.bricks[x].rare==true?`background-image: url(img/` + module.bricks[x].name.toLowerCase() + `MarbleBrot.png);`:""}" class="${module.bricks[x].rare==true?` rareBrick`:``}">
        <div class="brick" style="background-image: url(img/${module.bricks[x].name.toLowerCase()}${module.bricks[x].rare==true?`Rare`:``}.png);">
        ${renderString(module.bricks[x].name + (module.bricks[x].rare==true?`+`:``), "screen")}${penalty==false?`<div style="height: 16px"></div>`:`<div style="height: 4px"></div>`+renderString(penalty+`% Repeat Penalty`, "screenSmall")+`<div style="height: 4px"></div>`}${renderString(module.bricks[x].sign + power + module.bricks[x].sign2 + (penalty==false?"":" ("+(isFloat(module.bricks[x].power)&&module.bricks[x].allowDecimal?formatDecimal(module.bricks[x].power, 2):Math.floor(module.bricks[x].power))+")"), "screen")}</div></div>`
    }

    document.querySelector(".inventoryStorage").innerHTML = ""
    for (let x = 0; x < 12; x++){
        if (x == inventory.capacity){
            document.querySelector(".inventoryStorage").innerHTML += `<div onmouseenter="if(player.money >= ${costs.inventory[x]}){this.style.backgroundImage = 'url(img/lockedSlotHalfHover.png)'}" onmouseleave="this.style.backgroundImage = 'url(img/lockedSlotHalf.png)'" onclick="if (player.money >= ${costs.inventory[x]}){player.money -= ${costs.inventory[x]}; playSound('audio/buy.mp3'); inventory.capacity++; renderState()}" style="background-image: url(img/lockedSlotHalf.png);" class="halfbrick">${renderStrings(["",costs.inventory[x]+"pts"], "screen")}</div>`
            continue
        }
        if (x >= inventory.capacity){
            document.querySelector(".inventoryStorage").innerHTML += `<div style="background-image: url(img/lockedSlotHalf.png);" class="halfbrick">${renderString("", "screenSmall")+renderStrings([costs.inventory[x]+"pts","Buy Prior Slot"], "screen")}</div>`
            continue
        }
        if (inventory.bricks[x] == undefined){
            document.querySelector(".inventoryStorage").innerHTML += `<div
            onmouseenter="this.style.backgroundImage = 'url(img/titleSlotHalf.png)'"
            onmouseleave="this.style.backgroundImage = 'url(img/emptySlotHalf.png)'"
            style="background-image: url(img/emptySlotHalf.png);" class="halfbrick"></div>`
            continue
        }
        let power = inventory.bricks[x].power
        power = isFloat(power)?formatDecimal(power, 2):power
        document.querySelector(".inventoryStorage").innerHTML += `<div
        onmouseenter="this.style.filter = 'brightness(150%)'"
        onmouseleave="this.style.filter = 'brightness(100%)'"
        style="${inventory.bricks[x].rare==true?`background-image: url(img/` + inventory.bricks[x].name.toLowerCase() + `MarbleBrot.png);`:""}" class="${inventory.bricks[x].rare==true?` rareBrick`:``}">
        <div class="halfbrick" style="background-image: url(img/${inventory.bricks[x].name.toLowerCase()}Half${inventory.bricks[x].rare==true?`Rare`:``}.png);">
        ${renderString(inventory.bricks[x].name + (inventory.bricks[x].rare==true?`+`:``), "screen")}<div style="height: 16px"></div>${renderString(inventory.bricks[x].sign + power + inventory.bricks[x].sign2, "screen")}</div>`
    }

    document.querySelector(".shopStorage").innerHTML = ""
    for (let x = 0; x < 12; x++){
        if (x == shop.capacity){
            document.querySelector(".shopStorage").innerHTML += `<div onmouseenter="if(player.money >= ${costs.shop[x]}){this.style.backgroundImage = 'url(img/lockedSlotHalfHover.png)'}" onmouseleave="this.style.backgroundImage = 'url(img/lockedSlotHalf.png)'" onclick="if (player.money >= ${costs.shop[x]}){player.money -= ${costs.shop[x]}; playSound('audio/buy.mp3'); shop.capacity++; renderState()}" style="background-image: url(img/lockedSlotHalf.png);" class="halfbrick">${renderStrings(["",costs.shop[x]+"pts"], "screen")}</div>`
            continue
        }

        if (x >= shop.capacity){
            document.querySelector(".shopStorage").innerHTML += `<div style="background-image: url(img/lockedSlotHalf.png);" class="halfbrick">${renderString("", "screenSmall")+renderStrings([costs.shop[x]+"pts","Buy Prior Slot"], "screen")}</div>`
            continue
        }
        if (shop.bricks[x] == undefined){
            document.querySelector(".shopStorage").innerHTML += `<div style="background-image: url(img/emptySlotHalf.png);" class="halfbrick"></div>`
            continue
        }
        let power = shop.bricks[x].power
        power = isFloat(power)?formatDecimal(power, 2):power
        document.querySelector(".shopStorage").innerHTML += `<div
        onmouseenter="if(player.money >= shop.bricks[${x}].cost){this.style.filter = 'brightness(150%)'}"
        onmouseleave="this.style.filter = 'brightness(100%)'"
        onclick="buyFromShop(${x})" style="${shop.bricks[x].rare==true?`background-image: url(img/` + shop.bricks[x].name.toLowerCase() + `MarbleBrot.png);`:""}" class="${shop.bricks[x].rare==true?`rareBrick`:``}">
        <div class="halfbrick" style="background-image: url(img/${shop.bricks[x].name.toLowerCase()}Half${shop.bricks[x].rare==true?`Rare`:``}.png);">
        ${renderString(shop.bricks[x].name + (shop.bricks[x].rare==true?`+`:``), "screen")}${renderString(shop.bricks[x].sign + power + shop.bricks[x].sign2, "screen")}${renderString("Cost: " + formatNumber(shop.bricks[x].cost, 2, true), "screen")}</div></div>`
    }

    document.querySelector(".infoStorage").innerHTML = ""
    for (let x = 0; x < 8; x++){
        if (bricks[x] == undefined){
            document.querySelector(".infoStorage").innerHTML += `<div style="background-image: url(img/emptySlotHalf.png);" class="halfbrick"></div>`
            continue
        }

        document.querySelector(".infoStorage").innerHTML += `<div style="${player.infoRare==true?`background-image: url(img/` + bricks[x].name.toLowerCase() + `MarbleBrot.png);`:""}" class="${player.infoRare==true?` rareBrick`:``}">
        <div class="halfbrick" style="background-image: url(img/${bricks[x].name.toLowerCase()}Half${player.infoRare==true?`Rare`:``}.png);">
        ${renderString(bricks[x].name + (player.infoRare==true?`+`:``), "screen")}<div style="height: 16px"></div>${renderString(bricks[x].unlock==-1?"Quota 1+":("Quota " + bricks[x].unlock + "+"), "screen")}</div></div>`
    }
    
    let estMoney = formatNumber(calculateBricks(), 2, true)
    document.querySelector(".runButton").innerHTML = renderStrings(["Run for", estMoney + (estMoney==1?"pt":"pts")], "outline")
    document.querySelector(".runButton").innerHTML += renderStrings(["", player.runs + " Left"], "outlineSmall")

    document.querySelector(".moduleTitleText").innerHTML = renderStrings([`Catalyst`,``,formatNumber(player.catalyst, 2, true) + (player.catalyst==1?"pt":"pts")], "outline")

    let money = formatNumber(player.money, 2, true)
    document.querySelector(".moduleMoneyText").innerHTML = renderStrings(["You have", money + (money==1?"pt":"pts")], "outline")

    if (player.rerolls < 3){
        document.querySelector(".shopRerollButton").innerHTML = renderStrings(["Reroll", `Free`], "outline")
        document.querySelector(".shopRerollButton").innerHTML += renderStrings(["", `${3-player.rerolls} Left`], "outlineSmall")
    } else if (player.rerolls < 8){
        document.querySelector(".shopRerollButton").innerHTML = renderStrings(["Reroll", formatNumber(rerollFormula(), 2, true) + `pts`], "outline")
        document.querySelector(".shopRerollButton").innerHTML += renderStrings(["", `${8-player.rerolls} Left`], "outlineSmall")
    } else {
        document.querySelector(".shopRerollButton").innerHTML = renderStrings([""], "outlineSmall")
        document.querySelector(".shopRerollButton").innerHTML += renderStrings(["Out of", "stock"], "outline")
    }

    if (quotaFormula() >= player.quota.points){
        let quota = formatNumber(quotaFormula()-player.quota.points, 2, true)
        document.querySelector(".quotaButton").innerHTML = renderStrings(["Quota " + player.quota.level, quota + "pts"], "outline")
    } else {
        document.querySelector(".quotaButton").innerHTML = renderStrings(["Q" + player.quota.level + " Reached!", "Click to end"], "outline")
    }

    mobileBlocking()
}

function run(){
    document.querySelector(".UITutorial").style.display = "none"

    dragArrow.allowed = false

    animatedCalculateBricks()

    player.runs--
}

async function quotaCheck(){
    if (player.quota.points >= quotaFormula() && isFinite(quotaFormula())){
        player.rerolls = 0
        player.quota.level++
        player.quota.points = 0
        player.runs = 10

        playSound("audio/scored.mp3")
        rerollShop(true)

        if (player.quota.level == 11){
            let screens = [
                [`${renderDots(30, "-")}`,`${renderDots(30, "=")}`,`${renderDots(30, "-")}`],
                ["","",""],
                ["","SHIFT COMPLETE",""],
                ["","BEGINNING OVERTIME",""],
                ["","",""],
                [`${renderDots(30, "-")}`,`${renderDots(30, "=")}`,`${renderDots(30, "-")}`]
            ]
            
            for (let x = 0; x < 6; x++){
                setTimeout(async ()=>{
                    document.querySelector(".multiScreen"+x).innerHTML = renderStrings([renderDots(30, randomListItem(["#","=","-"])), renderDots(30, randomListItem(["#","=","-"])), renderDots(30, randomListItem(["#","=","-"]))], "screen")
                    await wait(50)
                    document.querySelector(".multiScreen"+x).innerHTML = renderStrings(screens[x], "screen")
                }, Math.floor(350*Math.random()))
            }
            
            await wait(5000)
        }

        dragArrow.allowed = true

        let medals = [
            [95390, player.quota.level > 1],
            [95391, player.quota.level > 2],
            [95392, player.quota.level > 3],
            [95393, player.quota.level > 4],
            [95394, player.quota.level > 6],
            [95395, player.quota.level > 10],
            [95396, player.quota.level > 15],
            [95397, player.quota.level > 20],
            [95398, player.quota.level > 25]
        ]

        for (let x = 0; x < medals.length; x++){
            unlockMedal(medals[x][0], medals[x][1])
        }
        
        localStorage.setItem("BRICKEDUPRUNDATA", JSON.stringify({"player": player, "modules": module, "inventory": inventory, "shop": shop}))

        return true
    } else {
        playSound("audio/failed.mp3")
        document.querySelector(".calculatingBarrier").style.display = "block"

        if (player.quota.level > meta.bestQuota){
            meta.bestQuota = player.quota.level
        }

        if (player.bestRound > meta.bestRound){
            meta.bestRound = player.bestRound
        }

        if (player.mostPoints > meta.mostPoints){
            meta.mostPoints = player.mostPoints
        }

        meta.shifts++
        uploadToLeaderboard(16526, meta.shifts)

        if (!isFinite(quotaFormula())){
            meta.shiftsInfinite++
            uploadToLeaderboard(16529, meta.shiftsInfinite)
        } else if (player.quota.level > 10){
            meta.shiftsComplete++
            uploadToLeaderboard(16528, meta.shiftsComplete)
        } else {
            meta.shiftsFailed++
            uploadToLeaderboard(16527, meta.shiftsFailed)
        }

        localStorage.setItem("BRICKEDUPMETADATA", JSON.stringify(meta))

        localStorage.removeItem('BRICKEDUPRUNDATA')
        
        let screens = [
            [`${renderDots(30, "-")}`,`${renderDots(30, "=")}`,`${renderDots(30, "-")}`],
            ["",`QUOTA ${player.quota.level} FAILED`,""],
            [`POINTS EARNED: ${formatNumber(player.money, 2, true)}`,`BEST ROUND: ${formatNumber(player.bestRound, 2, true)}`,`WEALTH PEAK: ${formatNumber(player.mostPoints, 2, true)}`],
            ["","LIFETIME STATS",""],
            [`HIGHEST QUOTA: ${meta.bestQuota}`,`BEST ROUND: ${formatNumber(meta.bestRound, 2, true)}`, `WEALTH PEAK: ${formatNumber(meta.mostPoints, 2, true)}`],
            [`SHIFTS: ${meta.shifts}`,`SHIFTS COMPLETE: ${meta.shiftsComplete}`,`SHIFTS FAILED: ${meta.shiftsFailed}`]
        ]
        
        for (let x = 0; x < 6; x++){
            setTimeout(async ()=>{
                document.querySelector(".multiScreen"+x).innerHTML = renderStrings([renderDots(30, randomListItem(["#","=","-"])), renderDots(30, randomListItem(["#","=","-"])), renderDots(30, randomListItem(["#","=","-"]))], "screen")
                await wait(50)
                document.querySelector(".multiScreen"+x).innerHTML = renderStrings(screens[x], "screen")
            }, Math.floor(350*Math.random()))
        }
        
        await wait(10000)

        renderTitleScreens()

        document.querySelector(".title").style.display = "block"
    
        document.querySelector(".calculatingLeftWall").style.left = "0px"
        document.querySelector(".calculatingRightWall").style.right = "0px"

        playSound("audio/slide.mp3", 50)

        setTimeout(()=>{
            playSound("audio/hit.mp3")

            shake(4, 0.05, true)

            activeMusic.pause()
            activeAmbient.pause()
        }, 250)

        renderState()
        return false
    }
}

function kill(){
    localStorage.removeItem('BRICKEDUPRUNDATA')

    renderTitleScreens()
        
    document.querySelector(".title").style.display = "block"

    document.querySelector(".calculatingLeftWall").style.left = "0px"
    document.querySelector(".calculatingRightWall").style.right = "0px"

    playSound("audio/slide.mp3", 50)

    setTimeout(()=>{
        playSound("audio/hit.mp3")

        shake(4, 0.05, true)

        activeMusic.pause()
        activeAmbient.pause()
    }, 250)
}

function renderTitleScreens(){
    let screens = [
        [`${renderDots(30, "-")}`,`${renderDots(30, "=")}`,`${renderDots(30, "-")}`],
        ["PROGRAM READY","","MATH_BRICKS.BAT"],
        ["","NEW SHIFT",""],
        (localStorage.getItem("BRICKEDUPRUNDATA") != null?["","CONTINUE SHIFT",""]:["","",""]),
        (window.location != window.parent.location?["","FULLSCREEN",""]:["","",""]),
        [`${renderDots(30, "-")}`,`${renderDots(30, "=")}`,`${renderDots(30, "-")}`]
    ]
    
    for (let x = 0; x < 6; x++){
        setTimeout(async ()=>{
            document.querySelector(".multiScreen"+x).innerHTML = renderStrings([renderDots(30, randomListItem(["#","=","-"])), renderDots(30, randomListItem(["#","=","-"])), renderDots(30, randomListItem(["#","=","-"]))], "screen")
            await wait(25)
            document.querySelector(".multiScreen"+x).innerHTML = renderStrings(screens[x], "screen")
        }, 150 + Math.floor(550*Math.random()))
    }
}

function drawLine(pos, size){
    let dist = [-(pos[0] - size[0]), -(pos[1] - size[1])]
    let line = document.createElement("div")
    line.style.position = "absolute"
    line.style.left = pos[0] + "px"
    line.style.top = pos[1]-2 + "px"

    line.style.transformOrigin = "left"
    line.style.rotate = Math.atan2(dist[1], dist[0]) * (180 / Math.PI) + "deg"

    line.style.width = calcHypotenuse(dist[0], dist[1]) + "px"
    line.style.height = "4px"

    line.style.backgroundImage = "url(img/dragLine.png)"
    document.querySelector(".moveArrow").appendChild(line)

    let head = document.createElement("div")
    head.style.position = "absolute"
    head.style.left = size[0]-5 + "px"
    head.style.top = size[1]-5 + "px"

    head.style.transformOrigin = "center"
    head.style.rotate = Math.atan2(dist[1], dist[0]) * (180 / Math.PI) + "deg"

    head.style.width = "10px"
    head.style.height = "10px"

    head.style.backgroundImage = "url(img/dragHead.png)"
    document.querySelector(".moveArrow").appendChild(head)
}

let dragArrow = {
    "state": "idle",
    "start": [0,0],
    "allowed": false
}

function calculateMove(start, end){
    if (start[0] < 0 || start[0] > 512 || start[1] < 64 || start[1] > 448){return}
    if (end[0] < 0 || end[0] > 512 || end[1] < 64 || end[1] > 512){return}

    checkState()
    
    let startID = Math.floor(start[1]/64)-1
    let endID = Math.floor(end[1]/64)-1

    if (start[0] <= 256){
        if (module.bricks[startID] == undefined){return}

        if (end[1] > 448){
            module.bricks.splice(startID, 1)
        } else if (end[0] <= 256){
            if (module.bricks[endID] == undefined){return}

            let tempBrick = Object.assign({}, module.bricks[startID])
            module.bricks[startID] = module.bricks[endID]
            module.bricks[endID] = tempBrick
        } else if (end[0] > 256){
            endID = (Math.floor(end[1]/64)-1)*2+(end[0]>384)

            if (endID >= inventory.capacity){return}

            if (endID > module.bricks.length){
                inventory.bricks.push(module.bricks[startID])
                module.bricks.splice(startID, 1)
            } else {
                let tempBrick = Object.assign({}, module.bricks[startID])
                module.bricks[startID] = inventory.bricks[endID]
                inventory.bricks[endID] = tempBrick
            }
            
        }
    }
    if (start[0] > 256){
        startID = (Math.floor(start[1]/64)-1)*2+(start[0]>384)
        if (inventory.bricks[startID] == undefined){return}

        if (end[1] > 448){
            inventory.bricks.splice(startID, 1)
        } else if (end[0] <= 256){
            if (endID >= module.capacity){return}

            if (endID > module.bricks.length){
                module.bricks.push(inventory.bricks[startID])
                inventory.bricks.splice(startID, 1)
            } else {
                let tempBrick = Object.assign({}, inventory.bricks[startID])
                inventory.bricks[startID] = module.bricks[endID]
                module.bricks[endID] = tempBrick
            }
        } else if (end[0] > 256){
            endID = (Math.floor(end[1]/64)-1)*2+(end[0]>384)
            
            if (inventory.bricks[endID] == undefined){return}

            let tempBrick = Object.assign({}, inventory.bricks[startID])
            inventory.bricks[startID] = inventory.bricks[endID]
            inventory.bricks[endID] = tempBrick
        }
    }

    checkState()

    renderState()
}

async function manualDragArrow(pos){
    if (dragArrow.state == "idle"){
        dragArrow.start = pos
        dragArrow.state = "held"

        document.querySelector(".bin").style.bottom = "0px"
        document.querySelector(".mobileInteractionBin").style.display = "block"
    } else if (dragArrow.state != "idle"){
        drawLine(dragArrow.start, pos)
        calculateMove(dragArrow.start, pos)

        dragArrow.state = "idle"
        dragArrow.start = [0,0]
        document.querySelector(".bin").style.bottom = "-65px"
        document.querySelector(".mobileInteractionBin").style.display = "none"

        await wait(100)
        document.querySelector(".moveArrow").innerHTML = ""
    }
}

function mobileBlocking(){
    for (let x = 0; x < 6; x++){
        document.querySelector(".left"+x).style.pointerEvents = (x < module.capacity?"all":"none")
    }

    for (let x = 0; x < 12; x++){
        document.querySelector(".right"+x).style.pointerEvents = (x < inventory.capacity?"all":"none")
    }
}

let titlePosition = {
    "left": {
        "pos": 224,
        "vel": 0,
        "target": 224
    },
    "right": {
        "pos": 224,
        "vel": 0,
        "target": 224
    }
}

let tick = Date.now()
function gameloop(){
    let d = (Date.now()-tick)/1000
    tick = Date.now()
    let relativeMouse = [mouse.pos[0]-((document.body.clientWidth-512)/2), mouse.pos[1]-((document.body.clientHeight-512)/2)]
    if (!mobile){
        if (mouse.click != false && dragArrow.allowed && document.querySelector(".shop").style.right == "-256px" && document.querySelector(".info").style.right == "-256px"){
            if (dragArrow.state == "idle" && mouse.pos[1]-((document.body.clientHeight-512)/2) < 448 && mouse.pos[1]-((document.body.clientHeight-512)/2) > 64 && mouse.pos[0]-((document.body.clientWidth-512)/2) < 512 && mouse.pos[0]-((document.body.clientWidth-512)/2) > 0){
                dragArrow.start = relativeMouse
                dragArrow.state = "held"

                playSound("audio/grab.mp3", 50)

                document.querySelector(".bin").style.bottom = "0px"
            }

            if (dragArrow.state != "idle"){
                document.querySelector(".moveArrow").innerHTML = ""

                if (true && mouse.pos[1]-((document.body.clientHeight-512)/2) < 512 && mouse.pos[1]-((document.body.clientHeight-512)/2) > 64 && mouse.pos[0]-((document.body.clientWidth-512)/2) < 512 && mouse.pos[0]-((document.body.clientWidth-512)/2) > 0){
                    if (relativeMouse[0] != dragArrow.start[0] || relativeMouse[1] != dragArrow.start[1]){
                        drawLine(dragArrow.start, relativeMouse)
                    }
                } else if (dragArrow.start){
                    dragArrow.state = "idle"
                    dragArrow.start = [0,0]
                    document.querySelector(".bin").style.bottom = "-65px"
                }
            }
        } else {
            if (dragArrow.state != "idle"){
                calculateMove(dragArrow.start, relativeMouse)

                playSound("audio/drop.mp3", 50)

                dragArrow.state = "idle"
                dragArrow.start = [0,0]
                document.querySelector(".moveArrow").innerHTML = ""
                document.querySelector(".bin").style.bottom = "-65px"
            }
        }
    }

    // if (document.querySelector(".title").style.display != "none"){
    //     if (relativeMouse[0] <= 256){
    //         titlePosition.left.target = clamp(32, 480, relativeMouse[1]+32)
    //     } else {
    //         titlePosition.right.target = clamp(32, 480, relativeMouse[1]+32)
    //     }

    //     titlePosition.left.pos += titlePosition.left.vel*d
    //     titlePosition.right.pos += titlePosition.right.vel*d

    //     titlePosition.left.vel -= titlePosition.left.vel*d*4
    //     titlePosition.right.vel -= titlePosition.right.vel*d*4

    //     if (titlePosition.left.pos > titlePosition.left.target){
    //         titlePosition.left.vel -= 800*d
    //     } else if (titlePosition.left.pos < titlePosition.left.target){
    //         titlePosition.left.vel += 800*d
    //     }

    //     if (titlePosition.right.pos > titlePosition.right.target){
    //         titlePosition.right.vel -= 800*d
    //     } else if (titlePosition.right.pos < titlePosition.right.target){
    //         titlePosition.right.vel += 800*d
    //     }

    //     document.querySelector(".titleScannerLeft").style.bottom = (512-titlePosition.left.pos)+"px"
    //     document.querySelector(".titleScannerRight").style.bottom = (512-titlePosition.right.pos)+"px"
    // }

    let rares = document.querySelectorAll(".rareBrick")
    for (let x = 0; x < rares.length; x++){
        let length = (Math.abs(Math.sin(x))/2)+0.5
        let dist = 256
        rares[x].style.backgroundPosition = `${-Math.round((Math.sin(Date.now()/(1e4*length))*dist)+(dist))}px ${-Math.round((Math.cos(Date.now()/(1e4*length))*dist)+(dist))}px`
    }

    document.querySelector(".bin").style.backgroundPosition = `${-768+(Math.sin(Date.now()/100000)*768)}px ${-768+(Math.cos(Date.now()/100000)*768)}px`

    doMusicShit()
}

setInterval(gameloop, 10)