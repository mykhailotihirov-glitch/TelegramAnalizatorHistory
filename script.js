let telegramData = null;
const fileInput = document.getElementById('fileInput');
const dateInput = document.getElementById('dateInput');
const searchBtn = document.getElementById('searchBtn');
const resultsDiv = document.getElementById('results');
const loader = document.getElementById('loader');

fileInput.addEventListener('change', function(event) {
    const file = event.target.files[0];
    if (!file) return;

    loader.style.display = 'block';
    resultsDiv.innerHTML = '';

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            telegramData = JSON.parse(e.target.result);
            loader.style.display = 'none';
            resultsDiv.innerHTML = '<p class="no-results">Файл успішно завантажено! Оберіть дату для пошуку.</p>';

            // Розблоковуємо елементи пошуку
            dateInput.disabled = false;
            searchBtn.disabled = false;
        } catch (error) {
            loader.style.display = 'none';
            resultsDiv.innerHTML = '<p class="no-results" style="color:red;">Помилка читання файлу. Переконайтеся, що це коректний result.json</p>';
        }
    };

    reader.readAsText(file);
});

searchBtn.addEventListener('click', function() {
    const targetDate = dateInput.value;
    if (!targetDate) {
        alert("Будь ласка, оберіть дату!");
        return;
    }

    resultsDiv.innerHTML = '';
    let totalMessagesFound = 0;
    if (!telegramData.chats || !telegramData.chats.list) {
        resultsDiv.innerHTML = '<p class="no-results" style="color:red;">Невірний формат експорту Telegram.</p>';
        return;
    }

    telegramData.chats.list.forEach(chat => {
        if (!chat.messages) return;

        const filteredMessages = chat.messages.filter(msg => {
            return msg.date && msg.date.startsWith(targetDate);
        });

        if (filteredMessages.length > 0) {
            totalMessagesFound += filteredMessages.length;

            const chatBlock = document.createElement('div');
            chatBlock.className = 'chat-block';

            const chatName = chat.name || `Без імені (ID: ${chat.id})`;
            chatBlock.innerHTML = `<h3 class="chat-title">${chatName} <span style="font-size: 0.8em; color: #888;">(${filteredMessages.length} пов.)</span></h3>`;

            filteredMessages.forEach(msg => {
                const msgDiv = document.createElement('div');
                msgDiv.className = 'message';

                let textContent = "<em>Медіа-файл або складне форматування</em>";
                if (typeof msg.text === 'string' && msg.text.trim() !== '') {
                    textContent = msg.text;
                } else if (Array.isArray(msg.text)) {
                    textContent = msg.text.map(part => typeof part === 'string' ? part : part.text).join('');
                }

                const time = new Date(msg.date).toLocaleTimeString('uk-UA');
                const sender = msg.from || 'Я';

                msgDiv.innerHTML = `
                    <span class="msg-time">${time} | <strong>${sender}</strong></span>
                    <p class="msg-text">${textContent}</p>
                `;
                chatBlock.appendChild(msgDiv);
            });
            resultsDiv.appendChild(chatBlock);
        }
    });

    if (totalMessagesFound === 0) {
        resultsDiv.innerHTML = `<p class="no-results">За <strong>${targetDate}</strong> повідомлень не знайдено.</p>`;
    }
});