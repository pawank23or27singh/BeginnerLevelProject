function openFeatures() {
    var allElems = document.querySelectorAll('.elem')
    var fullElemPage = document.querySelectorAll('.fullElem')
    var fullElemPageBackBtn = document.querySelectorAll('.fullElem .back')

    allElems.forEach(function (elem) {
        elem.addEventListener('click', function () {
            fullElemPage[elem.id].style.display = 'block'
        })
    })

    fullElemPageBackBtn.forEach(function (back) {
        back.addEventListener('click', function () {
            fullElemPage[back.id].style.display = 'none'
        })
    })
}

openFeatures()


function todoList() {

    var currentTask = []

    if (localStorage.getItem('currentTask')) {
        currentTask = JSON.parse(localStorage.getItem('currentTask'))
    } else {
        console.log('Task list is Empty');
    }



    function renderTask() {

        var allTask = document.querySelector('.allTask')

        var sum = ''

        currentTask.forEach(function (elem, idx) {
            var completedClass = elem.completed ? 'completed' : ''
            var buttonText = elem.completed ? 'Undo' : 'Mark as Completed'
            sum = sum + `<div class="task ${completedClass}">
        <h5>${elem.task} <span class=${elem.imp}>imp</span></h5>
        <div class="task-details">${elem.details || ''}</div>
        <div class="task-actions">
            <button onclick="toggleTaskComplete(${idx})">${buttonText}</button>
            <button onclick="deleteTask(${idx})" class="delete-btn">Delete</button>
        </div>
        </div>`
        })

        allTask.innerHTML = sum
        localStorage.setItem('currentTask', JSON.stringify(currentTask))
    }

    renderTask()

    let form = document.querySelector('.addTask form')
    let taskInput = document.querySelector('.addTask form #task-input')
    let taskDetailsInput = document.querySelector('.addTask form textarea')
    let taskCheckbox = document.querySelector('.addTask form #check')

    form.addEventListener('submit', function (e) {
        e.preventDefault()
        currentTask.push(
            {
                task: taskInput.value,
                details: taskDetailsInput.value,
                imp: taskCheckbox.checked,
                createdAt: new Date().toISOString(),
                id: Date.now()
            }
        )
        renderTask()

        taskCheckbox.checked = false
        taskInput.value = ''
        taskDetailsInput.value = ''
    })

    // Add task completion toggle functionality
    window.toggleTaskComplete = function(index) {
        if (currentTask[index]) {
            currentTask[index].completed = !currentTask[index].completed
            renderTask()
        }
    }

    // Add task deletion functionality
    window.deleteTask = function(index) {
        if (currentTask[index]) {
            currentTask.splice(index, 1)
            renderTask()
        }
    }
}

todoList()


function dailyPlanner() {
    var dayPlanner = document.querySelector('.day-planner')

    var dayPlanData = JSON.parse(localStorage.getItem('dayPlanData')) || {}

    var hours = Array.from({ length: 18 }, (_, idx) => `${6 + idx}:00 - ${7 + idx}:00`)


    var wholeDaySum = ''
    hours.forEach(function (elem, idx) {

        var savedData = dayPlanData[idx] || ''

        wholeDaySum = wholeDaySum + `<div class="day-planner-time">
    <p>${elem}</p>
    <input id=${idx} type="text" placeholder="..." value=${savedData}>
</div>`
    })

    dayPlanner.innerHTML = wholeDaySum


    var dayPlannerInput = document.querySelectorAll('.day-planner input')

    dayPlannerInput.forEach(function (elem) {
        elem.addEventListener('input', function () {
            console.log('hello');
            dayPlanData[elem.id] = elem.value

            localStorage.setItem('dayPlanData', JSON.stringify(dayPlanData))
        })
    })
}

dailyPlanner()


function motivationalQuote() {
    var motivationQuoteContent = document.querySelector('.motivation-2 h1')
    var motivationAuthor = document.querySelector('.motivation-3 h2')

    async function fetchQuote() {
        let response = await fetch('https://api.quotable.io/random')
        let data = await response.json()

        motivationQuoteContent.innerHTML = data.content
        motivationAuthor.innerHTML = data.author
    }

    fetchQuote()
}

motivationalQuote()


function pomodoroTimer() {


    let timer = document.querySelector('.pomo-timer h1')
    var startBtn = document.querySelector('.pomo-timer .start-timer')
    var pauseBtn = document.querySelector('.pomo-timer .pause-timer')
    var resetBtn = document.querySelector('.pomo-timer .reset-timer')
    var session = document.querySelector('.pomodoro-fullpage .session')
    var isWorkSession = true

    let totalSeconds = 25 * 60
    let timerInterval = null

    // Create audio context for sound notifications
    const audioContext = new (window.AudioContext || window.webkitAudioContext)()

    function playSound(frequency, duration) {
        const oscillator = audioContext.createOscillator()
        const gainNode = audioContext.createGain()
        
        oscillator.connect(gainNode)
        gainNode.connect(audioContext.destination)
        
        oscillator.frequency.value = frequency
        oscillator.type = 'sine'
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration)
        
        oscillator.start(audioContext.currentTime)
        oscillator.stop(audioContext.currentTime + duration)
    }

    function playNotificationSound() {
        // Play a pleasant notification sound
        playSound(523.25, 0.1) // C5 note
        setTimeout(() => playSound(659.25, 0.1), 100) // E5 note
        setTimeout(() => playSound(783.99, 0.2), 200) // G5 note
    }

    function updateTimer() {
        let minutes = Math.floor(totalSeconds / 60)
        let seconds = totalSeconds % 60

        timer.innerHTML = `${String(minutes).padStart('2', '0')}:${String(seconds).padStart('2', '0')}`
    }

    function startTimer() {
        clearInterval(timerInterval)

        if (isWorkSession) {

            timerInterval = setInterval(function () {
                if (totalSeconds > 0) {
                    totalSeconds--
                    updateTimer()
                } else {
                    isWorkSession = false
                    clearInterval(timerInterval)
                    timer.innerHTML = '05:00'
                    session.innerHTML = 'Take a Break'
                    session.style.backgroundColor = 'var(--blue)'
                    totalSeconds = 5 * 60
                    playNotificationSound() // Play sound when work session ends
                }
            }, 1000)
        } else {


            timerInterval = setInterval(function () {
                if (totalSeconds > 0) {
                    totalSeconds--
                    updateTimer()
                } else {
                    isWorkSession = true
                    clearInterval(timerInterval)
                    timer.innerHTML = '25:00'
                    session.innerHTML = 'Work Session'
                    session.style.backgroundColor = 'var(--green)'
                    totalSeconds = 25 * 60
                    playNotificationSound() // Play sound when break ends
                }
            }, 1000)
        }

    }

    function pauseTimer() {
        clearInterval(timerInterval)
    }
    function resetTimer() {
        totalSeconds = 25 * 60
        clearInterval(timerInterval)
        updateTimer()

    }
    startBtn.addEventListener('click', startTimer)
    pauseBtn.addEventListener('click', pauseTimer)
    resetBtn.addEventListener('click', resetTimer)



}

pomodoroTimer()



function weatherFunctionality() {


    // Using OpenWeatherMap API (free tier)
    var apiKey = 'bd5e378503939ddaee76f12ad7a97608'
    var city = 'Bhopal'




    var header1Time = document.querySelector('.header1 h1')
    var header1Date = document.querySelector('.header1 h2')
    var header2Temp = document.querySelector('.header2 h2')
    var header2Condition = document.querySelector('.header2 h4')
    var precipitation = document.querySelector('.header2 .precipitation')
    var humidity = document.querySelector('.header2 .humidity')
    var wind = document.querySelector('.header2 .wind')

    var data = null

    async function weatherAPICall() {
        try {
            var response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`)
            data = await response.json()

            header2Temp.innerHTML = `${Math.round(data.main.temp)}°C`
            header2Condition.innerHTML = data.weather[0].description
            wind.innerHTML = `Wind: ${data.wind.speed} km/h`
            humidity.innerHTML = `Humidity: ${data.main.humidity}%`
            precipitation.innerHTML = `Feels like: ${Math.round(data.main.feels_like)}°C`
        } catch (error) {
            console.log('Weather API error:', error)
            // Fallback to default values
            header2Temp.innerHTML = '20°C'
            header2Condition.innerHTML = 'Light rain'
            wind.innerHTML = 'Wind: 10 km/h'
            humidity.innerHTML = 'Humidity: 49%'
            precipitation.innerHTML = 'Precipitation: 35%'
        }
    }

    weatherAPICall()


    function timeDate() {
        const totalDaysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        const monthNames = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];
        var date = new Date()
        var dayOfWeek = totalDaysOfWeek[date.getDay()]
        var hours = date.getHours()
        var minutes = date.getMinutes()
        var seconds = date.getSeconds()
        var tarik = date.getDate()
        var month = monthNames[date.getMonth()]
        var year = date.getFullYear()

        header1Date.innerHTML = `${tarik} ${month}, ${year}`

        if (hours > 12) {
            header1Time.innerHTML = `${dayOfWeek}, ${String(hours - 12).padStart('2', '0')}:${String(minutes).padStart('2', '0')}:${String(seconds).padStart('2', '0')} PM`

        } else {
            header1Time.innerHTML = `${dayOfWeek}, ${String(hours).padStart('2', '0')}:${String(minutes).padStart('2', '0')}:${String(seconds).padStart('2', '0')} AM`
        }
    }

    setInterval(() => {
        timeDate()
    }, 1000);

}

weatherFunctionality()


function changeTheme() {

    var theme = document.querySelector('.theme')
    var rootElement = document.documentElement

    var flag = 0
    theme.addEventListener('click', function () {

        if (flag == 0) {
            rootElement.style.setProperty('--pri', '#F8F4E1')
            rootElement.style.setProperty('--sec', '#222831')
            rootElement.style.setProperty('--tri1', '#948979')
            rootElement.style.setProperty('--tri2', '#393E46')
            flag = 1
        } else if (flag == 1) {
            rootElement.style.setProperty('--pri', '#F1EFEC')
            rootElement.style.setProperty('--sec', '#030303')
            rootElement.style.setProperty('--tri1', '#D4C9BE')
            rootElement.style.setProperty('--tri2', '#123458')
            flag = 2
        } else if (flag == 2) {
            rootElement.style.setProperty('--pri', '#F8F4E1')
            rootElement.style.setProperty('--sec', '#381c0a')
            rootElement.style.setProperty('--tri1', '#FEBA17')
            rootElement.style.setProperty('--tri2', '#74512D')
            flag = 0
        }

    })


}

changeTheme()


function dailyGoals() {
    var goals = JSON.parse(localStorage.getItem('dailyGoals')) || []
    var goalForm = document.getElementById('goal-form')
    var goalInput = document.getElementById('goal-input')
    var goalCategory = document.getElementById('goal-category')
    var goalsList = document.getElementById('goals-list')

    function renderGoals() {
        var goalsHTML = ''
        goals.forEach(function(goal, index) {
            var categoryColors = {
                personal: '#FEBA17',
                work: '#381c0a',
                health: 'rgb(9, 138, 89)',
                learning: 'rgb(0, 191, 255)'
            }
            goalsHTML += `
                <div class="goal-item" data-index="${index}">
                    <div class="goal-content">
                        <h3>${goal.text}</h3>
                        <span class="goal-category" style="background-color: ${categoryColors[goal.category]}">${goal.category}</span>
                    </div>
                    <div class="goal-actions">
                        <button class="complete-goal" onclick="toggleGoal(${index})">
                            <i class="ri-${goal.completed ? 'checkbox-circle-fill' : 'checkbox-circle-line'}"></i>
                        </button>
                        <button class="delete-goal" onclick="deleteGoal(${index})">
                            <i class="ri-delete-bin-line"></i>
                        </button>
                    </div>
                </div>
            `
        })
        goalsList.innerHTML = goalsHTML
        localStorage.setItem('dailyGoals', JSON.stringify(goals))
    }

    window.toggleGoal = function(index) {
        goals[index].completed = !goals[index].completed
        renderGoals()
    }

    window.deleteGoal = function(index) {
        goals.splice(index, 1)
        renderGoals()
    }

    goalForm.addEventListener('submit', function(e) {
        e.preventDefault()
        if (goalInput.value.trim()) {
            goals.push({
                text: goalInput.value,
                category: goalCategory.value,
                completed: false,
                date: new Date().toDateString()
            })
            goalInput.value = ''
            renderGoals()
        }
    })

    // Clear goals daily
    var today = new Date().toDateString()
    var lastReset = localStorage.getItem('lastGoalReset')
    if (lastReset !== today) {
        goals = []
        localStorage.setItem('lastGoalReset', today)
    }

    renderGoals()
}

dailyGoals()