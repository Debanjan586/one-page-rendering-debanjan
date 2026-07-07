let main = document.querySelector('main');


const backgrounds = {
    dawn: "/backgrounds/morning.avif",
    morning: "/backgrounds/noon.avif",
    noon: "/backgrounds/afternoon.avif",
    evening: "/backgrounds/evening.avif",
    night: "/backgrounds/night.avif"
};

//Changes backgrounds according to time 

let currentTime = new Date ();

let currentHours = currentTime.getHours();

