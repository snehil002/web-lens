(()=>{

console.log("Anonymous tracking enabled!");

const script = document.currentScript;
const webId = script.getAttribute("webid");
const backendUrl = script.getAttribute("backendurl");
let canSendData, myTimeout;

/* create initial user data */
const userData = {
  "webId": webId,
  "currentUrlHost": location.origin,
  "currentPagePath": location.pathname,
  "visiOrOpenDateTime": "",
  "timeOnPageInS": 0,
  "trafficSource": document.referrer == "" ? "Direct" : new URL(document.referrer).hostname,
  "deviceWidth": screen.width
};

const supportsKeepalive = 'keepalive' in Request.prototype;
const supportsSendBeacon = 'sendBeacon' in navigator;



resetUserData();



/* Capture Page Hide Or Show Event */
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    /* Prepare final user data */
    if (canSendData) {
      const finalTimeMillis = new Date().getTime();
      const initialTimeMillis = userData["timeOnPageInS"];

      userData["timeOnPageInS"] = (finalTimeMillis - initialTimeMillis) / 1000;

      sendData();
    }
  }
  else if (document.visibilityState === "visible") {
    /* reset data */
    resetUserData();
  }
});



function resetUserData() {
  canSendData = false;
  
  clearTimeout(myTimeout);
  myTimeout = setTimeout(() => {
    canSendData = true;
  }, 10000);
  
  const initialTime = new Date();

  userData["visiOrOpenDateTime"] = initialTime.toISOString();
  userData["timeOnPageInS"] = initialTime.getTime();
}



/* Send Data to Analytics Server */
async function sendData () {
  if (supportsKeepalive) {
    const fetchOptions = {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=UTF-8"
      },
      body: JSON.stringify(userData),
      keepalive: true
    };
    try {
      await fetch(backendUrl, fetchOptions);
    }
    catch(err) {
    }
  }
  else if (supportsSendBeacon) {
    navigator.sendBeacon(
      backendUrl,
      new Blob(
        [JSON.stringify(userData)],
        {type: "text/plain;charset=UTF-8"}
      )
    );
  }
}

})();