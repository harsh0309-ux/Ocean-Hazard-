/* Dashboard Data */
let hazardCounts={"Oil Spill":0,"High Waves":0,"Jellyfish Bloom":0,"Unknown Hazard":0};

var chart=new Chart(document.getElementById("chart"),{
    type:"bar",
    data:{labels:Object.keys(hazardCounts),datasets:[{label:"Hazard Reports",data:Object.values(hazardCounts)}]}
});

/* Map Click */
const map=document.getElementById("worldMap");
map.addEventListener("click",function(event){
    let rect=map.getBoundingClientRect();
    let x=event.clientX-rect.left;
    let y=event.clientY-rect.top;
    let mapWidth=map.clientWidth;
    let mapHeight=map.clientHeight;
    let lon=(x/mapWidth)*360-180;
    let lat=90-(y/mapHeight)*180;
    document.getElementById("lat").value=lat.toFixed(4);
    document.getElementById("lon").value=lon.toFixed(4);
});

/* Marker Color */
function getColor(hazard){
    if(hazard==="Oil Spill") return "red";
    if(hazard==="High Waves") return "yellow";
    if(hazard==="Jellyfish Bloom") return "purple";
    return "gray";
}

/* Add Marker */
function addMarker(lat,lon,hazard){
    let mapWidth=map.clientWidth;
    let mapHeight=map.clientHeight;
    let x=(lon+180)*(mapWidth/360);
    let y=(90-lat)*(mapHeight/180);
    let marker=document.createElement("div");
    marker.className="marker";
    marker.style.left=x+"px";
    marker.style.top=y+"px";
    marker.style.background=getColor(hazard);
    document.getElementById("markerContainer").appendChild(marker);
}

/* Add Heat Zone */
function addHeatZone(lat,lon){
    let mapWidth=map.clientWidth;
    let mapHeight=map.clientHeight;
    let x=(lon+180)*(mapWidth/360);
    let y=(90-lat)*(mapHeight/180);
    let heat=document.createElement("div");
    heat.className="heat";
    heat.style.left=(x-30)+"px";
    heat.style.top=(y-30)+"px";
    document.getElementById("heatContainer").appendChild(heat);
}

/* Send Report */
function sendReport(){
    let description=document.getElementById("desc").value;
    let lat=document.getElementById("lat").value;
    let lon=document.getElementById("lon").value;

    fetch("/report",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({description:description,lat:lat,lon:lon})
    })
    .then(res=>res.json())
    .then(data=>{
        document.getElementById("result").innerText=
            "Hazards: "+data.hazards.join(", ")+" | Score: "+data.score;

        if(data.score>0.6){
            let alertBox=document.getElementById("alertBox");
            alertBox.style.display="block";
            alertBox.innerText="⚠ High Risk Hazard Detected";
        }

        data.hazards.forEach(function(h){
            addMarker(data.lat,data.lon,h);
            addHeatZone(data.lat,data.lon);
            hazardCounts[h]++;
        });

        chart.data.datasets[0].data=Object.values(hazardCounts);
        chart.update();
    });
}

/* Clear Map */
function clearMap(){
    document.getElementById("markerContainer").innerHTML="";
    document.getElementById("heatContainer").innerHTML="";
    document.getElementById("alertBox").style.display="none";
    document.getElementById("result").innerText="";
}