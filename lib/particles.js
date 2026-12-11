// Lovingly ripped from Master Baiter

let particles = []
let particleCap = 0

function createParticles(count){
    particleCap = count
    document.querySelector(".gameWorldParticles").innerHTML = ""
    for (let x = 0; x < count; x++){
        let prop = document.createElement("div")

        prop.className = "particle"+x

        prop.style.position = "absolute"

        document.querySelector(".gameWorldParticles").appendChild(prop)
    }
}

createParticles(200)

function scrollParticles(){
    particles = particles.slice(0, particleCap)
    for (let x = 0; x < particleCap; x++){
        if (particles[x] != undefined){
            let delta = (Date.now() - particles[x].start) / particles[x].duration

            let propX = particles[x].pos[0]
            let propY = particles[x].pos[1]

            document.querySelector(".particle"+x).style.opacity = "100%"

            if (particles[x].type == "yarc"){
                propX = particles[x].pos[0] + (particles[x].dist[0]*delta)
                propY = particles[x].pos[1] + (particles[x].dist[1]*Math.sin(delta*Math.PI))//+(((2-propZ)*8)-5)
            } else if (particles[x].type == "yarcfade"){
                propX = particles[x].pos[0] + (particles[x].dist[0]*delta)
                propY = particles[x].pos[1] + (particles[x].dist[1]*Math.sin(delta*Math.PI))

                document.querySelector(".particle"+x).style.opacity = 100-(((delta-particles[x].dEnd+0.5)*2)*100) + "%"
            } else if (particles[x].type == "line"){
                propX = particles[x].pos[0] + (particles[x].dist[0]*delta)
                propY = particles[x].pos[1] + (particles[x].dist[1]*delta)
            } else if (particles[x].type == "fade"){
                propX = particles[x].pos[0] + (particles[x].dist[0]*delta)
                propY = particles[x].pos[1] + (particles[x].dist[1]*delta)

                document.querySelector(".particle"+x).style.opacity = 100-(delta*100) + "%"
            }

            document.querySelector(".particle"+x).style.left = propX + "px"
            document.querySelector(".particle"+x).style.top = propY + "px"

            document.querySelector(".particle"+x).style.width = particles[x].size[0] + "px"
            document.querySelector(".particle"+x).style.height = particles[x].size[1] + "px"

            document.querySelector(".particle"+x).style.backgroundImage = `url(${particles[x].img[0]})`
            if (particles[x].img[1]){
                document.querySelector(".particle"+x).style.backgroundPosition = `${Math.random()*2048}px ${Math.random()*2048}px`
            }

            if (delta >= particles[x].dEnd){
                particles.splice(x, 1)
            }
        } else {
            document.querySelector(".particle"+x).style.backgroundImage = ``
        }
    }
}

//spawnParticle([256, 256, 0], [0, 256, 0], 1000, "img/ice.png", [2, 2])

function spawnParticle(pos, dist, duration, img, size, type, tag="", dEnd=1){
    particles.push({
        "pos": pos,
        "type": type,
        "dist": dist,
        "duration": duration,
        "img": img,
        "size": size,
        "tag": tag,
        "dEnd": dEnd,
        "start": Date.now()
    })
}

function clearParticles(){
    particles = []
    scrollParticles()
}