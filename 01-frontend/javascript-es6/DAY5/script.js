const toggleBtn = document.getElementById("toggleBtn");
const circle = document.getElementById("circle");
const container = document.getElementById("container");

let isOn = false;


toggleBtn.addEventListener("click", () => {

    if (isOn === false) {

        circle.style.transform = "translateX(24px)";
        toggleBtn.style.backgroundColor = "blue";
        container.style.backgroundColor = "yellow";
        // container.style.boxShadow="10px, 20px, gray"

        isOn = true;

    } else {

        circle.style.transform = "translateX(0px)";
        toggleBtn.style.backgroundColor = "white";
        container.style.backgroundColor = "gray";

        isOn = false;
    }

});


// function toggleSwtich(){
//     if (isOn===false){
//         circle.style.transform = "translateX(24px)";
//         toggleBtn.style.backgroundColor = "blue";
//         container.style.backgroundColor = "yellow";
//         isOn=true;

//     }else{
//         circle.style.transform = "translateX(0px)";
//         toggleBtn.style.backgroundColor = "white";
//         container.style.backgroundColor = "gray";

//         isOn = false;
//     }
// }
// toggleBtn.addEventListener("click", () => {

//     toggleSwtich();

// });
