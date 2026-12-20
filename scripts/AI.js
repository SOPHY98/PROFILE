const form = document.getElementById("chatForm");
const input = document.getElementById("userInput");
const messages = document.getElementById("messages");
const typing = document.getElementById("typing");

function addMessage(text, sender) {
    const message = document.createElement("div");

    message.classList.add("message", sender);
    message.textContent = text;

    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
}

form.addEventListener("submit", async function(e) {
    e.preventDefault();

    const userMessage = input.value.trim();

    if (!userMessage) return;

    addMessage(userMessage, "user");
    input.value = "";

    typing.style.display = "block";

    try {
        // Connect your AI backend here.
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: userMessage
            })
        });

        if (!response.ok) {
            throw new Error("Server error");
        }

        const data = await response.json();

        addMessage(data.reply, "bot");

    } catch (error) {
        addMessage(
            "Sorry, I couldn't connect to the AI server. Please try again.",
            "bot"
        );
    } finally {
        typing.style.display = "none";
    }
});
