// Local portfolio demos. No login, API keys or member data are needed.
(() => {
  const dialog = document.querySelector('dialog');
  const title = document.getElementById('dialog-title');
  const body = dialog.querySelector('.dialog-body');
  const footer = dialog.querySelector('.dialog-footer');
  const symbol = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
  const icon = (path) =>
    '<svg viewBox="0 0 24 24" aria-hidden="true" stroke-width="2.3"><path d="' + path + '"/></svg>';
  const features = [
    {
      key: 'bmi',
      name: 'BMI Calculator',
      label: 'Update Stats',
      src: 'assets/active/bmi.jpg',
      icon: 'M3 4v16h18M6 14l4-4 4 4 7-8M16 6h5v5',
      info: 'Keep your basal physical statistics updated to ensure your AI recommendations remain highly accurate.',
    },
    {
      key: 'diet',
      name: 'AI Diet Plan',
      label: 'Get Diet Plan',
      src: 'assets/active/diet.png',
      icon: 'M8 3h8M10 3v7L4 19v2h16v-2l-6-9V3M8 14h8',
      info: 'Generate a personalized Indian diet plan based on your BMI, age, and dietary preferences.',
    },
    {
      key: 'workout',
      name: 'AI Workout Plan',
      label: 'Get Workout Plan',
      src: 'assets/active/workout.jpg',
      icon: 'M1 12h22M4 7v10M7 4v16M17 4v16M20 7v10',
      info: 'Get a custom weekly workout routine tailored to your fitness goals and physical profile.',
    },
    {
      key: 'learn',
      name: 'Learn &amp; Compete',
      label: 'Explore',
      src: 'assets/active/learn.jpg',
      icon: 'M3 6h18v15H3zM3 11h18M8 3v5M16 3v5M8 16h1m5 0h1',
      info: 'Explore upcoming Indian shows, competitions, and master your form with curated tutorials.',
    },
  ];
  const external = (href, label) =>
    '<a class="text-link" target="_blank" rel="noopener" href="' +
    href +
    '">' +
    label +
    symbol('arrow-up-right') +
    '</a>';
  const logo = '<span class="al-brand"><img src="assets/active/logo.png" alt="">ActiveLife</span>';
  function activeScreen(interactive) {
    const tag = interactive ? 'button' : 'span';
    return (
      '<span class="active-app">' +
      '<span class="al-nav">' +
      logo +
      (interactive
        ? '<span class="demo-badge">Dashboard demo</span>'
        : '<span>Home</span><span>Dashboard</span><span>Diet Plan</span><span>AI Workout</span><span>My Workout</span><span>Learn &amp; Compete</span><span>Profile</span><span class="logout">Logout</span>') +
      '</span><span class="al-greeting">' +
      (interactive
        ? 'Explore the four dashboard tools'
        : 'Welcome back, Dhruv Patel! Manage your fitness journey.') +
      '</span>' +
      '<span class="al-grid">' +
      features
        .map(
          (f, i) =>
            '<' +
            tag +
            ' class="al-card" ' +
            (interactive ? 'data-feature="' + i + '"' : '') +
            '>' +
            '<img loading="lazy" src="' +
            f.src +
            '" alt="">' +
            '<span class="al-icon">' +
            icon(f.icon) +
            '</span>' +
            '<b>' +
            f.name +
            '</b><span class="al-desc">' +
            f.info +
            '</span>' +
            '<span class="al-action">' +
            (interactive
              ? ['Calculate BMI', 'View sample meals', 'View sample week', 'Form tips'][i]
              : f.label) +
            '</span>' +
            '</' +
            tag +
            '>',
        )
        .join('') +
      '</span></span>'
    );
  }

  const smartScreen = () => {
    const sidebar = ['Overview', 'Transactions', 'Alert queue', 'Live Gateway', 'Reports &amp; Models'];
    const stats = [
      ['Transactions screened', '54', 'Across the active window'],
      ['Fraud rate', '0%', 'Labeled positive transactions'],
      ['Needs review', '47', '0 high-risk signals'],
      ['Data quality', '100%', 'No missing fields detected'],
    ];
    return (
      '<span class="sp-app"><span class="sp-sidebar">' +
      '<strong>' +
      icon('M12 2 3 6v6q0 7 9 10 9-3 9-10V6zM8 12l3 3 5-6') +
      '<span>SMARTPAY<em>GUARD</em></span></strong>' +
      '<small>Risk workspace</small>' +
      sidebar
        .map((txt, i) => '<span><i>' + ['⊞', '⇄', '♧', '▣', '▥'][i] + '</i>' + txt + '</span>')
        .join('') +
      '</span><span class="sp-main"><span class="sp-bar">Smartpayguard　 〉 <b>Overview</b><em>DP　 dhruv patel　 ADMIN</em></span>' +
      '<span class="sp-content"><small>Live risk monitoring / MongoDB + Groq AI</small>' +
      '<strong>Good night, <em>dhruv patel.</em></strong>' +
      '<span class="sp-copy">Here’s the current pulse across your payment network.<em>●　MongoDB connected</em></span>' +
      '<span class="sp-stats">' +
      stats.map((a) => '<span>' + a[0] + '<b>' + a[1] + '</b>' + a[2] + '</span>').join('') +
      '</span>' +
      '<span class="sp-graphs"><span><small>Signal volume</small><b>Transactions over time</b>' +
      '<span class="sp-chart"><span>1</span><span>0.75</span><span>0.5</span><span>0.25</span><span>0</span></span></span>' +
      '<span><small>Risk distribution</small><b>Current posture</b>' +
      ['Critical', 'High', 'Medium', 'Low']
        .map((t, i) => '<span class="sp-level">' + t + '<i>' + [0, 0, 7, 47][i] + '</i></span>')
        .join('') +
      '</span></span></span></span></span>'
    );
  };
  document.querySelector('.active-screen').innerHTML = activeScreen(false);
  document.querySelector('.smart-screen').innerHTML = smartScreen();

  const mealChoices = [
    [
      ['Breakfast', 'Vegetable poha with curd'],
      ['Lunch', 'Rajma, steamed rice and cucumber salad'],
      ['Snack', 'Roasted chana and fruit'],
      ['Dinner', 'Paneer bhurji, roti and seasonal vegetables'],
    ],
    [
      ['Breakfast', 'Masala omelette and toast'],
      ['Lunch', 'Chicken curry, rice and salad'],
      ['Snack', 'Fruit and curd'],
      ['Dinner', 'Grilled fish, roti and mixed vegetables'],
    ],
  ];
  const workout = [
    ['Monday', 'Upper body · Push-ups, rows and overhead presses'],
    ['Tuesday', 'Cardio · Brisk walking or cycling'],
    ['Wednesday', 'Lower body · Squats, lunges and calf raises'],
    ['Thursday', 'Recovery · Easy walk and mobility exercises'],
    ['Friday', 'Full body · Rows, step-ups and planks'],
    ['Saturday', 'Cardio · A swim or a bike ride'],
    ['Sunday', 'Rest day'],
  ];
  const tips = [
    ['Squat', 'Keep your heels grounded and let your knees follow the direction of your toes.'],
    ['Push-up', 'Keep your shoulders, hips and heels in line as you lower yourself.'],
    ['Plank', 'Keep your elbows under your shoulders and breathe steadily.'],
  ];
  const rows = (items) =>
    '<dl>' +
    items.map(([item, value]) => '<div><dt>' + item + '</dt><dd>' + value + '</dd></div>').join('') +
    '</dl>';
  function showActive(index) {
    body.innerHTML = '<div class="screen active-screen">' + activeScreen(true) + '</div>';
    if (index !== undefined)
      body.querySelector('[data-feature="' + index + '"]').focus({ preventScroll: true });
  }
  function feature(index) {
    const chosen = features[index];
    const panels = {
      bmi:
        '<p>Try a calculation with the sample measurements or enter your own. Values stay in this preview.</p>' +
        '<form class="bmi-form"><label>Height (cm)<input type="number" inputmode="decimal" step="any" min="30" max="300" name="height" value="175" required></label>' +
        '<label>Weight (kg)<input type="number" inputmode="decimal" step="any" min="1" max="700" name="weight" value="70" required></label>' +
        '<button class="al-action" type="submit">Calculate BMI</button></form><output aria-live="polite">Enter height and weight to calculate BMI.</output>',
      diet:
        '<p>Sample day · Switch between two examples of an Indian meal plan.</p>' +
        '<div class="meal-options"><button data-meal="0" aria-pressed="true">Vegetarian</button><button data-meal="1" aria-pressed="false">Non-vegetarian</button></div><div class="meal-list">' +
        rows(mealChoices[0]) +
        '</div>',
      workout: '<p>Sample weekly plan · General fitness</p>' + rows(workout),
      learn: '<p>Sample exercise guide · Form tips</p>' + rows(tips),
    };
    body.innerHTML =
      '<div class="feature">' +
      '<button class="back" data-back="' +
      index +
      '">' +
      symbol('arrow-right') +
      ' Dashboard</button>' +
      '<h3>' +
      chosen.name +
      '</h3>' +
      panels[chosen.key] +
      '</div>';
    body.scrollTop = 0;
    body.querySelector('.back').focus({ preventScroll: true });
  }
  body.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const cm = form.elements.height.valueAsNumber,
      kg = form.elements.weight.valueAsNumber;
    const bmi = kg / Math.pow(cm / 100, 2);
    body.querySelector('output').textContent = 'BMI  ' + bmi.toFixed(1) + ' kg/m²';
  });
  body.addEventListener('input', (e) => {
    if (e.target.closest('.bmi-form'))
      body.querySelector('output').textContent = 'Calculate again to update your result.';
  });
  body.addEventListener('click', (event) => {
    const target = event.target.closest('button');
    if (!target) return;
    const { feature: card, back, meal } = target.dataset;
    if (card !== undefined) feature(Number(card));
    if (back !== undefined) showActive(Number(back));
    if (meal !== undefined) {
      body
        .querySelectorAll('[data-meal]')
        .forEach((b) => b.setAttribute('aria-pressed', String(target === b)));
      body.querySelector('.meal-list').innerHTML = rows(mealChoices[meal]);
    }
  });
  function openDemo(project) {
    if (project === 'active') {
      title.textContent = 'ActiveLife';
      showActive();
      footer.innerHTML =
        '<p>Interactive demo with sample data. The live dashboard requires sign-in.</p>' +
        external('https://activelife-mu.vercel.app/', 'Open live site');
    } else {
      title.textContent = 'SmartPayGuard';
      body.innerHTML =
        '<div class="smart-scroll" tabindex="0" aria-label="SmartPayGuard overview with sample data"><div class="screen smart-screen">' +
        smartScreen() +
        '</div></div>';
      footer.innerHTML =
        '<p>Dashboard preview with sample data. I built the backend and scoring system. Asmita Patel developed the interface.</p>' +
        external('https://github.com/dp941113-spec/SmartPayGuard', 'View GitHub');
    }
    dialog.showModal();
    body.scrollTop = 0;
    document.body.classList.remove('custom-cursor');
  }
  document
    .querySelectorAll('[data-open]')
    .forEach((button) => button.addEventListener('click', () => openDemo(button.dataset.open)));
  dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close();
  });
  dialog.addEventListener('close', () => body.replaceChildren());
})();
