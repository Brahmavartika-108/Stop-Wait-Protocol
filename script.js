/* =========================================================
   STOP AND WAIT ARQ PROTOCOL SIMULATOR
   ========================================================= */

/* =========================================================
   GLOBAL VARIABLES
   ========================================================= */

let isRunning = false;
let isPaused = false;

let totalPacketsSent = 0;
let totalAcknowledgements = 0;
let totalLostPackets = 0;

let currentSequence = 0;
let currentPacket = 1;

let simulationInterval = null;

/* =========================================================
   DOM ELEMENTS
   ========================================================= */

const transmissionStatus =
    document.getElementById("transmissionStatus");

const packetsSent =
    document.getElementById("packetsSent");

const ackCount =
    document.getElementById("ackCount");

const lostPackets =
    document.getElementById("lostPackets");

const packetSignal =
    document.getElementById("packetSignal");

const ackSignal =
    document.getElementById("ackSignal");

const logTableBody =
    document.getElementById("logTableBody");

const consoleOutput =
    document.getElementById("consoleOutput");

const scriptOutput =
    document.getElementById("scriptOutput");

const delayInput =
    document.getElementById("delayInput");

const timeoutInput =
    document.getElementById("timeoutInput");

const lossInput =
    document.getElementById("lossInput");

const packetInput =
    document.getElementById("packetInput");

const startBtn =
    document.getElementById("startBtn");

const pauseBtn =
    document.getElementById("pauseBtn");

const resetBtn =
    document.getElementById("resetBtn");

const runCodeBtn =
    document.getElementById("runCodeBtn");

/* =========================================================
   MONACO EDITOR
   ========================================================= */

let editor;

require.config({
    paths: {
        vs: "https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs"
    }
});

require(["vs/editor/editor.main"], function () {

    editor = monaco.editor.create(
        document.getElementById("editor"),
        {
            value: `// ============================================
// STOP AND WAIT CUSTOM SCRIPT
// ============================================

simulatePackets({
    totalPackets: 5,
    packetDelay: 2000,
    timeout: 5000,
    packetLossProbability: 20
});

// You can customize:
// totalPackets
// packetDelay
// timeout
// packetLossProbability
`,
            language: "javascript",

            theme: "vs-dark",

            fontSize: 15,

            minimap: {
                enabled: false
            },

            automaticLayout: true
        }
    );

});

/* =========================================================
   CONSOLE LOGGER
   ========================================================= */

function logConsole(message, type = "success") {

    const line = document.createElement("div");

    line.classList.add("console-line");
    line.classList.add(type);

    line.textContent =
        `[${new Date().toLocaleTimeString()}] ${message}`;

    consoleOutput.appendChild(line);

    consoleOutput.scrollTop =
        consoleOutput.scrollHeight;
}

/* =========================================================
   OUTPUT LOGGER
   ========================================================= */

function logScriptOutput(message) {

    const line =
        document.createElement("div");

    line.style.marginBottom = "10px";

    line.textContent = message;

    scriptOutput.appendChild(line);

    scriptOutput.scrollTop =
        scriptOutput.scrollHeight;
}

/* =========================================================
   STATUS UPDATE
   ========================================================= */

function updateStatusCards() {

    packetsSent.textContent =
        totalPacketsSent;

    ackCount.textContent =
        totalAcknowledgements;

    lostPackets.textContent =
        totalLostPackets;
}

/* =========================================================
   TABLE LOGGER
   ========================================================= */

function addTableRow(
    packetNumber,
    sequence,
    status,
    acknowledgement,
    time
) {

    const row =
        document.createElement("tr");

    row.innerHTML = `
        <td>${packetNumber}</td>
        <td>${sequence}</td>
        <td>${status}</td>
        <td>${acknowledgement}</td>
        <td>${time}</td>
    `;

    logTableBody.appendChild(row);

    logTableBody.scrollTop =
        logTableBody.scrollHeight;
}

/* =========================================================
   PACKET ANIMATION
   ========================================================= */

function animatePacket() {

    return new Promise((resolve) => {

        packetSignal.style.transition = "none";
        packetSignal.style.left = "-80px";

        setTimeout(() => {

            packetSignal.style.transition =
                "all 2s linear";

            packetSignal.style.left =
                "100%";

        }, 100);

        setTimeout(() => {

            resolve();

        }, 2200);

    });

}

/* =========================================================
   ACK ANIMATION
   ========================================================= */

function animateAcknowledgement() {

    return new Promise((resolve) => {

        ackSignal.style.transition = "none";
        ackSignal.style.right = "-80px";

        setTimeout(() => {

            ackSignal.style.transition =
                "all 2s linear";

            ackSignal.style.right =
                "100%";

        }, 100);

        setTimeout(() => {

            resolve();

        }, 2200);

    });

}

/* =========================================================
   RANDOM LOSS CHECK
   ========================================================= */

function isPacketLost(probability) {

    const randomValue =
        Math.random() * 100;

    return randomValue < probability;
}

/* =========================================================
   WAIT FUNCTION
   ========================================================= */

function delay(ms) {

    return new Promise(resolve =>
        setTimeout(resolve, ms)
    );
}

/* =========================================================
   MAIN STOP AND WAIT FUNCTION
   ========================================================= */

async function startSimulation() {

    if (isRunning) {

        logConsole(
            "Simulation already running.",
            "warning"
        );

        return;
    }

    isRunning = true;
    isPaused = false;

    transmissionStatus.textContent =
        "Running";

    transmissionStatus.style.color =
        "#22c55e";

    logConsole(
        "Simulation started successfully."
    );

    const packetDelay =
        parseInt(delayInput.value);

    const timeoutDuration =
        parseInt(timeoutInput.value);

    const lossProbability =
        parseInt(lossInput.value);

    const totalPackets =
        parseInt(packetInput.value);

    for (
        let packet = 1;
        packet <= totalPackets;
        packet++
    ) {

        while (isPaused) {

            await delay(500);

        }

        if (!isRunning) {

            break;
        }

        currentPacket = packet;

        logConsole(
            `Sending Packet ${packet} with sequence ${currentSequence}`
        );

        addTableRow(
            packet,
            currentSequence,
            "SENT",
            "-",
            new Date().toLocaleTimeString()
        );

        totalPacketsSent++;

        updateStatusCards();

        await animatePacket();

        await delay(packetDelay);

        const packetLost =
            isPacketLost(lossProbability);

        if (packetLost) {

            totalLostPackets++;

            updateStatusCards();

            logConsole(
                `Packet ${packet} lost during transmission.`,
                "error"
            );

            addTableRow(
                packet,
                currentSequence,
                "LOST",
                "-",
                new Date().toLocaleTimeString()
            );

            transmissionStatus.textContent =
                "Timeout";

            transmissionStatus.style.color =
                "#ef4444";

            logConsole(
                `Timeout waiting for ACK of packet ${packet}`,
                "warning"
            );

            await delay(timeoutDuration);

            logConsole(
                `Retransmitting packet ${packet}`
            );

            packet--;

            continue;
        }

        logConsole(
            `Receiver received packet ${packet}`
        );

        await animateAcknowledgement();

        totalAcknowledgements++;

        updateStatusCards();

        addTableRow(
            packet,
            currentSequence,
            "RECEIVED",
            `ACK ${currentSequence}`,
            new Date().toLocaleTimeString()
        );

        logConsole(
            `ACK ${currentSequence} received successfully`
        );

        currentSequence =
            currentSequence === 0 ? 1 : 0;

        transmissionStatus.textContent =
            "Running";

        transmissionStatus.style.color =
            "#22c55e";

        await delay(1000);

    }

    if (isRunning) {

        transmissionStatus.textContent =
            "Completed";

        transmissionStatus.style.color =
            "#3b82f6";

        logConsole(
            "Simulation completed successfully."
        );
    }

    isRunning = false;
}

/* =========================================================
   PAUSE SIMULATION
   ========================================================= */

function pauseSimulation() {

    if (!isRunning) {

        return;
    }

    isPaused = !isPaused;

    if (isPaused) {

        transmissionStatus.textContent =
            "Paused";

        transmissionStatus.style.color =
            "#facc15";

        pauseBtn.textContent =
            "Resume";

        logConsole(
            "Simulation paused.",
            "warning"
        );

    } else {

        transmissionStatus.textContent =
            "Running";

        transmissionStatus.style.color =
            "#22c55e";

        pauseBtn.textContent =
            "Pause";

        logConsole(
            "Simulation resumed."
        );
    }

}

/* =========================================================
   RESET SIMULATION
   ========================================================= */

function resetSimulation() {

    isRunning = false;
    isPaused = false;

    totalPacketsSent = 0;
    totalAcknowledgements = 0;
    totalLostPackets = 0;

    currentSequence = 0;
    currentPacket = 1;

    updateStatusCards();

    transmissionStatus.textContent =
        "Idle";

    transmissionStatus.style.color =
        "white";

    logTableBody.innerHTML = "";

    consoleOutput.innerHTML = "";

    scriptOutput.innerHTML = "";

    pauseBtn.textContent =
        "Pause";

    logConsole(
        "Simulation reset completed."
    );

}

/* =========================================================
   CUSTOM SCRIPT EXECUTION
   ========================================================= */

function simulatePackets(config) {

    if (config.totalPackets) {

        packetInput.value =
            config.totalPackets;
    }

    if (config.packetDelay) {

        delayInput.value =
            config.packetDelay;
    }

    if (config.timeout) {

        timeoutInput.value =
            config.timeout;
    }

    if (config.packetLossProbability) {

        lossInput.value =
            config.packetLossProbability;
    }

    logScriptOutput(
        "Custom simulation configuration loaded."
    );

    logScriptOutput(
        JSON.stringify(config, null, 4)
    );

}

/* =========================================================
   EXECUTE CUSTOM CODE
   ========================================================= */

function executeCustomCode() {

    try {

        scriptOutput.innerHTML = "";

        const userCode =
            editor.getValue();

        const customFunction =
            new Function(
                "simulatePackets",
                userCode
            );

        customFunction(
            simulatePackets
        );

        logScriptOutput(
            "Script executed successfully."
        );

        logConsole(
            "Custom script execution completed."
        );

    } catch (error) {

        logScriptOutput(
            "ERROR: " + error.message
        );

        logConsole(
            "Custom script execution failed.",
            "error"
        );
    }

}

/* =========================================================
   BUTTON EVENTS
   ========================================================= */

startBtn.addEventListener(
    "click",
    startSimulation
);

pauseBtn.addEventListener(
    "click",
    pauseSimulation
);

resetBtn.addEventListener(
    "click",
    resetSimulation
);

runCodeBtn.addEventListener(
    "click",
    executeCustomCode
);

/* =========================================================
   INITIALIZATION
   ========================================================= */

window.addEventListener(
    "load",
    () => {

        logConsole(
            "Stop & Wait Protocol Simulator Ready."
        );

        updateStatusCards();

    }
);