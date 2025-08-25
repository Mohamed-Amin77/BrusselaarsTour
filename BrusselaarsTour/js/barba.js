if (window.barba && window.gsap) {
  if (window.barbaPrefetch) {
    barba.use(barbaPrefetch);
  }

  barba.init({
    prefetch: true,
    transitions: [
      {
        name: "opacity-transition",
        //This code i.e. leave - enter is used to prevent the flash of unstyled content
        //Hide next container until CSS is applied, then fade it in
        leave: (data) => {
          return gsap.to(data.current.container, {
            opacity: 0,
            duration: 0.3
          });
        },

        enter: (data) => {
          gsap.set(data.next.container, {
            opacity: 0,
            visibility: "hidden"
          });

          requestAnimationFrame(() => {
            gsap.set(data.next.container, { visibility: "visible" });
            gsap.to(data.next.container, {
              opacity: 1,
              duration: 0.3
            });
          });
        }
      }
    ]
  });

  //Centralized barba init functions
  function runInit(page) {
    if (page === "home") initHomePage();
    else if (page === "choose-categories") initCategoriesPage();
    else if (page === "select-places") initPlacesPage();
    // else if (page === "tour") initTourPage();
  }

  //First page load
  barba.hooks.once(({ next }) => {
    runInit(next.namespace);
  });

  // Every subsequent transition i.e. F5 or going back
  barba.hooks.afterEnter(({ next }) => {
    runInit(next.namespace);
  });
}
