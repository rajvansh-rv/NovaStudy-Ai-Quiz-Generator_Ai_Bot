document.addEventListener('DOMContentLoaded', () => {
    const generateBtn = document.getElementById('generate-btn');
    const attachBtn = document.querySelector('.attach-btn');
    const pdfUpload = document.getElementById('pdf-upload');
    const heroIntro = document.getElementById('hero-intro');
    const outputArea = document.getElementById('output-area');
    const aiInput = document.getElementById('ai-input');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // Helper to switch UI to Loading
    function setLoading(isLoading) {
        if (isLoading) {
            generateBtn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Generating";
            generateBtn.style.opacity = '0.8';
            generateBtn.disabled = true;
            attachBtn.disabled = true;
        } else {
            generateBtn.innerHTML = "<i class='bx bx-sparkles'></i> Generate";
            generateBtn.style.opacity = '1';
            generateBtn.disabled = false;
            attachBtn.disabled = false;
        }
    }

    // Helper to reveal output
    function revealOutput() {
        heroIntro.style.opacity = '0';
        heroIntro.style.transform = 'translateY(-20px)';
        setTimeout(() => {
            heroIntro.style.display = 'none';
            outputArea.style.display = 'block';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 400);
    }

    // Helper to render quiz
    function renderQuiz(quizData) {
        const quizContainer = document.getElementById('tab-quiz');
        if (!Array.isArray(quizData) || quizData.length === 0) {
            quizContainer.innerHTML = `<h3>Practice Quiz</h3><div class="content-box"><p>${quizData}</p></div>`;
            return;
        }

        let html = `<h3>Practice Quiz</h3><div class="content-box" id="quiz-form">`;
        quizData.forEach((q, index) => {
            html += `
                <div class="quiz-item" data-answer="${q.answer}" data-topic="${q.topic || 'General'}" style="margin-bottom: 20px;">
                    <p><strong>Q${index + 1}:</strong> ${q.question}</p>`;
            q.options.forEach(opt => {
                html += `<label class="quiz-option" style="display: block; margin-bottom: 8px; cursor: pointer;">
                            <input type="radio" name="q${index}" value="${opt}"> ${opt}
                         </label>`;
            });
            html += `</div>`;
        });
        html += `<button id="submit-quiz" class="btn" style="margin-top: 10px; padding: 10px 20px; background: var(--primary-color); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">Submit Quiz</button>`;
        html += `<div id="quiz-result" style="display: none; margin-top: 20px; font-weight: bold; font-size: 1.1rem;"></div>`;
        html += `</div>`;
        
        quizContainer.innerHTML = html;

        document.getElementById('submit-quiz').addEventListener('click', async () => {
            let correctCount = 0;
            const weakTopics = new Set();
            const items = document.querySelectorAll('.quiz-item');
            items.forEach((item, i) => {
                const selected = item.querySelector(`input[name="q${i}"]:checked`);
                const correctAnswer = item.getAttribute('data-answer');
                const topic = item.getAttribute('data-topic');
                
                // Reset colors
                const labels = item.querySelectorAll('label');
                labels.forEach(l => {
                   l.style.color = '';
                   l.style.fontWeight = '';
                });

                if (selected) {
                    const selectedVal = selected.value;
                    const selectedLabel = selected.parentElement;
                    if (selectedVal === correctAnswer) {
                        correctCount++;
                        selectedLabel.style.color = '#10b981'; // Green
                        selectedLabel.style.fontWeight = 'bold';
                    } else {
                        selectedLabel.style.color = '#ef4444'; // Red
                        weakTopics.add(topic);
                        // Find the correct label and highlight it
                        labels.forEach(l => {
                            if (l.innerText.trim() === correctAnswer.trim()) {
                                l.style.color = '#10b981';
                                l.style.fontWeight = 'bold';
                            }
                        });
                    }
                } else {
                    weakTopics.add(topic);
                    // Highlight correct answer if none selected
                    labels.forEach(l => {
                        if (l.innerText.trim() === correctAnswer.trim()) {
                            l.style.color = '#10b981'; // Green
                        }
                    });
                }
            });

            const resultDiv = document.getElementById('quiz-result');
            const accuracy = Math.round((correctCount / items.length) * 100);
            resultDiv.innerHTML = `Score: ${correctCount}/${items.length} (${accuracy}%)`;
            resultDiv.style.display = 'block';
            resultDiv.style.color = accuracy >= 50 ? '#10b981' : '#ef4444';

            // Save to localStorage
            const history = JSON.parse(localStorage.getItem('novaPerformance') || '[]');
            history.push({
                score: correctCount,
                total: items.length,
                accuracy: accuracy,
                timestamp: new Date().toISOString()
            });
            localStorage.setItem('novaPerformance', JSON.stringify(history));

            // Trigger Weak Topic Detection
            if (weakTopics.size > 0) {
                resultDiv.innerHTML += `<div id="weakness-loading" style="margin-top: 15px; color: var(--text-muted); font-size: 0.95rem; font-weight: normal;"><i class='bx bx-loader-alt bx-spin'></i> AI is analyzing your weak areas...</div>`;
                
                try {
                    const response = await fetch("http://localhost:8000/analyze-weakness", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ topics: Array.from(weakTopics) })
                    });
                    
                    if (response.ok) {
                        const data = await response.json();
                        document.getElementById('weakness-loading').remove();
                        
                        if (data.weakness || data.suggestion) {
                            resultDiv.innerHTML += `
                            <div class="weakness-section">
                                <h4 style="color: var(--secondary-color); margin-bottom: 8px;">Weak Areas Detected</h4>
                                <div style="font-size: 0.95rem; font-weight: normal; color: var(--text-main);">
                                    ${data.weakness}
                                    <br><br>
                                    <strong style="color: var(--primary-color);">Suggestions to Improve:</strong>
                                    <br>
                                    ${data.suggestion}
                                </div>
                            </div>`;
                        }
                    } else {
                        document.getElementById('weakness-loading').innerText = "Failed to analyze weak topics.";
                    }
                } catch (error) {
                    console.error(error);
                    document.getElementById('weakness-loading').innerText = "Error analyzing weak topics.";
                }
            }
        });
    }

    // Helper to handle API response
    function populateData(data) {
        document.getElementById('tab-notes').innerHTML = `<h3>Generated Notes</h3><div class="content-box">${data.notes}</div>`;
        document.getElementById('tab-plan').innerHTML = `<h3>Personalized Study Plan</h3><div class="content-box">${data.plan}</div>`;
        renderQuiz(data.quiz);
        revealOutput();
    }

    function handleError(error) {
        console.error("Error fetching AI data:", error);
        document.getElementById('tab-notes').innerHTML = `<h3>Generated Notes</h3><div class="content-box"><p style="color:red;">Error connecting to server. Make sure it is running on http://localhost:8000</p></div>`;
        document.getElementById('tab-quiz').innerHTML = `<h3>Practice Quiz</h3><div class="content-box"><p style="color:red;">Error connecting to server.</p></div>`;
        document.getElementById('tab-plan').innerHTML = `<h3>Personalized Study Plan</h3><div class="content-box"><p style="color:red;">Error connecting to server.</p></div>`;
        revealOutput();
    }

    // Connect attach button to hidden file input
    attachBtn.addEventListener('click', (e) => {
        e.preventDefault();
        pdfUpload.click();
    });

    // Handle PDF Upload
    pdfUpload.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setLoading(true);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("http://localhost:8000/upload-pdf", {
                method: "POST",
                body: formData
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Upload failed");
            }

            const data = await response.json();
            populateData(data);
        } catch (error) {
            handleError(error);
        } finally {
            setLoading(false);
            pdfUpload.value = ''; // reset
        }
    });

    // Handle Generate Button Click
    generateBtn.addEventListener('click', async () => {
        const inputText = aiInput.value.trim();
        if (!inputText) {
            aiInput.parentElement.style.border = '1px solid rgba(239, 68, 68, 0.5)';
            aiInput.parentElement.style.boxShadow = '0 0 15px rgba(239, 68, 68, 0.2)';
            setTimeout(() => {
                aiInput.parentElement.style.border = '';
                aiInput.parentElement.style.boxShadow = '';
            }, 1000);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch("http://localhost:8000/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: inputText })
            });
            const data = await response.json();
            populateData(data);
        } catch (error) {
            handleError(error);
        } finally {
            setLoading(false);
        }
    });

    // Handle Tab Switching in Output
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => {
                c.style.display = 'none';
                c.style.opacity = '0';
            });
            btn.classList.add('active');
            const tabId = btn.getAttribute('data-tab');
            const targetContent = document.getElementById(`tab-${tabId}`);
            targetContent.style.display = 'block';
            setTimeout(() => {
                targetContent.style.opacity = '1';
                targetContent.style.animation = 'slideDown 0.4s ease forwards';
            }, 10);
        });
    });

    // Performance Modal Logic
    const btnCheckPerformance = document.getElementById('btn-check-performance');
    const performanceModal = document.getElementById('performance-modal');
    const closeModal = document.getElementById('close-modal');
    const performanceDataContainer = document.getElementById('performance-data');

    if (btnCheckPerformance) {
        btnCheckPerformance.addEventListener('click', () => {
            const history = JSON.parse(localStorage.getItem('novaPerformance') || '[]');
            if (history.length === 0) {
                performanceDataContainer.innerHTML = '<p>No performance data available yet. Complete a quiz to see your stats!</p>';
            } else {
                let html = `<h3 style="margin-bottom: 1rem; color: var(--primary-color);">Past Attempts</h3>`;
                // Show most recent attempts first
                [...history].reverse().forEach((entry, idx) => {
                    const d = new Date(entry.timestamp);
                    const isPassed = entry.accuracy >= 50;
                    const color = isPassed ? '#10b981' : '#ef4444';
                    html += `
                    <div class="performance-item">
                        <strong style="font-size: 1.1rem;">Attempt ${history.length - idx}</strong> <span style="font-size: 0.8rem; color: var(--text-muted); float: right;">${d.toLocaleDateString()} ${d.toLocaleTimeString()}</span><br>
                        <div style="margin-top: 0.5rem; display: flex; justify-content: space-between;">
                            <span>Score: <strong>${entry.score}/${entry.total}</strong></span>
                            <span style="color: ${color}; font-weight: bold;">Accuracy: ${entry.accuracy}%</span>
                        </div>
                    </div>
                    `;
                });
                performanceDataContainer.innerHTML = html;
            }
            performanceModal.style.display = 'flex';
        });
    }

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            performanceModal.style.display = 'none';
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === performanceModal) {
            performanceModal.style.display = 'none';
        }
    });
});
