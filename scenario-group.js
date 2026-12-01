const AppearanceScenarios = {
  mount(options) {
    const prefix = 'advanced-';
    const advancedPage = location.pathname.endsWith('/advanced.html');
    const params = new URLSearchParams(location.search);
    const advancedItems = options.scenarios.map((entry) => entry.items
      ? { ...entry, items: entry.items.map((item) => ({ ...item, id: prefix + item.id })) }
      : { ...entry, id: prefix + entry.id });
    const activeId = (id) => advancedPage ? prefix + id : id;

    const frame = DemoFrame.mount({
      ...options,
      scenarios: [...options.scenarios, ...advancedItems],
      value: { scenario: activeId(options.value.scenario) },
      onChange({ scenario, variant }) {
        const advanced = scenario.startsWith(prefix);
        const id = advanced ? scenario.slice(prefix.length) : scenario;
        if (advanced !== advancedPage) {
          const target = new URL(advanced ? 'advanced.html' : './', location.href);
          target.searchParams.set('scenario', id);
          if (variant) target.searchParams.set('variant', variant);
          location.assign(target);
          return;
        }
        options.onChange({ scenario: id, variant });
      },
    });

    const firstOption = document.querySelector('.df-panel .df-radio[data-scenario="advanced-demo"]');
    const firstBlock = firstOption.closest('.df-options');
    const group = document.createElement('details');
    group.className = 'df-card df-card--scen appearance-scenarios';
    group.open = advancedPage;
    const heading = document.createElement('summary');
    heading.textContent = 'Расширенная настройка оформления';
    group.append(heading);
    const list = document.createElement('div');
    list.className = 'appearance-scenarios__list';
    list.setAttribute('role', 'radiogroup');
    list.setAttribute('aria-label', heading.textContent);
    group.append(list);

    // DemoFrame уже подключил обработчики к этим кнопкам.
    while (firstBlock.nextElementSibling) list.append(firstBlock.nextElementSibling);
    list.prepend(firstBlock);
    const panel = firstOption.closest('.df-panel') || document.querySelector('.df-panel');
    panel.lastElementChild.before(group);

    return {
      select: (id, variant) => frame.select(activeId(id), variant),
      restoreScenario() {
        const id = params.get('scenario');
        if (!id) return;
        const radios = [...panel.querySelectorAll('.df-radio')];
        const variant = params.get('variant');
        const matches = (radio) => !radio.disabled && radio.dataset.scenario === activeId(id);
        if (radios.some(matches)) {
          const validVariant = radios.some((radio) => matches(radio) && radio.dataset.variant === variant);
          frame.select(activeId(id), validVariant ? variant : undefined);
        }
      },
    };
  },
};
