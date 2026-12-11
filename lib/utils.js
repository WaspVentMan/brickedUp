function randomListItem(list){
    return Object.assign([], list[Math.floor(Math.random()*list.length)])
}

function clamp(min, max, value){
    return Math.min(max, Math.max(min, value))
}

async function gimmie(url) {
    let response = await fetch(url)
    return await response.json()
}

async function wait(ms){
    return new Promise((resolve) => {
        setTimeout(function() {
            resolve()
        }, ms)
    })
}

function inRangeOf(x, y, z){
    return x > y-z && x < y+z
}

function rangeOf(x, y){
    return Math.abs(x-y)
}

function calcHypotenuse(a, b) {return Math.sqrt((a * a) + (b * b))}

function isFloat(number){
    return String(number).includes(".")
}

function factorial(n) {
    let res = 1;
    for (let i = 1; i <= n; i++) {
        res *= i;
    }
    return res;
}

function formatNumber(num, dp, round=false){
    if (num > 9999999){num = num.toExponential(dp).replaceAll("+", "")}
    else if (!round){num = formatDecimal(num, dp)} else (num = Math.round(num))
    return num
}

function shake(amount, length, fade=false){
    let start = Date.now()
    let shakeloop = setInterval(function (){
        if (start+(1000*length) < Date.now()){
            document.querySelector(".gamewindow").style.left = "0px"
            document.querySelector(".gamewindow").style.top  = "0px"
            clearInterval(shakeloop)
            return
        }

        let random = [
            (Math.random()-0.5)*2*amount,
            (Math.random()-0.5)*2*amount
        ]

        if (fade){
            random[0]*=(start+(1000*length)-Date.now())/(1000*length)
            random[1]*=(start+(1000*length)-Date.now())/(1000*length)
        }

        document.querySelector(".gamewindow").style.left = random[0] + "px"
        document.querySelector(".gamewindow").style.top  = random[1] + "px"
    }, 0)
}