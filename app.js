// Keep the site's navigation, application form, and scroll effects in one small script.
const menuToggle = document.querySelector(".menu-toggle"); // Finds the mobile navigation button.
const siteHeader = document.querySelector(".myhome"); // Finds the header that owns the open-menu state.
const navigationLinks = document.querySelectorAll(".nav-links a"); // Collects links that navigate to page sections.
const anchorLinks = document.querySelectorAll('a[href^="#"]'); // Collects every same-page link, including cards and footer links.
const sections = document.querySelectorAll("body > section[id]"); // Collects each primary section for active-link updates.
const languageWrapper = document.querySelector(".gtranslate_wrapper"); // Finds the container where GTranslate inserts its selector.
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // Checks whether the visitor prefers less motion.
let scrollFrame = 0; // Stores the active frame so a new navigation or user input can stop the current scroll.

function configureLanguageSelector() { // Adds accessibility and language synchronization once GTranslate creates its dropdown.
    if (!(languageWrapper instanceof HTMLElement)) return false; // Stops when the widget container is missing.
    const languageSelector = languageWrapper.querySelector("select.gt_selector"); // Finds the third-party selector inside its own container.
    if (!(languageSelector instanceof HTMLSelectElement)) return false; // Waits until GTranslate has actually inserted its dropdown.
    languageSelector.setAttribute("aria-label", "Website language"); // Names the generated selector for assistive technology.
    const savedLanguage = languageSelector.value.split("|")[1]; // Reads the target language restored by GTranslate.
    if (savedLanguage) document.documentElement.lang = savedLanguage; // Synchronizes the document language on page load.
    languageSelector.addEventListener("change", () => { // Updates the document language whenever a visitor chooses a translation.
        const selectedLanguage = languageSelector.value.split("|")[1]; // Extracts the chosen target language from the widget option.
        if (selectedLanguage) document.documentElement.lang = selectedLanguage; // Keeps screen readers and browser language tools in sync.
    }); // Finishes language change synchronization.
    return true; // Tells the observer that setup completed successfully.
} // Finishes GTranslate selector configuration.

if (!configureLanguageSelector() && languageWrapper instanceof HTMLElement) { // Watches for the dropdown if the remote widget loads after this script.
    const languageObserver = new MutationObserver(() => { // Responds when GTranslate inserts its selector into the page.
        if (configureLanguageSelector()) languageObserver.disconnect(); // Stops observing after accessible language setup completes.
    }); // Finishes the widget insertion observer callback.
    languageObserver.observe(languageWrapper, { childList: true, subtree: true }); // Watches only the small widget container for inserted elements.
} // Finishes optional delayed widget setup.

function stopSectionScroll() { // Stops an in-progress scripted scroll when the visitor takes control.
    if (scrollFrame) window.cancelAnimationFrame(scrollFrame); // Cancels the queued animation frame, if there is one.
    scrollFrame = 0; // Resets the frame marker after cancellation.
} // Finishes scroll cancellation.

function scrollToSection(target) { // Scrolls to a section quickly while keeping it below the fixed header.
    stopSectionScroll(); // Prevents overlapping animations when another section is selected.
    const headerOffset = siteHeader instanceof HTMLElement ? siteHeader.offsetHeight + 12 : 12; // Leaves clearance for the fixed navigation.
    const startPosition = window.scrollY; // Records the current vertical position.
    const targetPosition = Math.max(0, target.getBoundingClientRect().top + startPosition - headerOffset); // Calculates the section's visible destination.
    if (reducedMotion) { window.scrollTo(0, targetPosition); return; } // Jumps directly when the visitor requests reduced motion.
    const duration = 320; // Keeps section navigation smooth but much faster than the browser's long-distance default.
    const startTime = performance.now(); // Captures the start time for consistent animation progress.
    const animateScroll = (currentTime) => { // Updates the scroll position on each animation frame.
        const progress = Math.min((currentTime - startTime) / duration, 1); // Calculates progress and caps it at completion.
        const easedProgress = 1 - Math.pow(1 - progress, 3); // Eases smoothly into the destination.
        window.scrollTo(0, startPosition + (targetPosition - startPosition) * easedProgress); // Moves the viewport toward the section.
        if (progress < 1) scrollFrame = window.requestAnimationFrame(animateScroll); // Continues until the section is reached.
        else scrollFrame = 0; // Clears the active frame marker when the animation finishes.
    }; // Finishes one scroll animation frame.
    scrollFrame = window.requestAnimationFrame(animateScroll); // Starts the quick section scroll.
} // Finishes section scrolling.

anchorLinks.forEach((link) => { // Gives all same-page links the same quick navigation behavior.
    link.addEventListener("click", (event) => { // Intercepts only ordinary in-page link activation.
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; // Preserves modified clicks and existing handlers.
        const target = document.getElementById(link.hash.slice(1)); // Finds the section or element named by the link fragment.
        if (!(target instanceof HTMLElement)) return; // Leaves external or missing destinations to the browser.
        event.preventDefault(); // Prevents the browser's slower native smooth-scroll animation.
        window.history.pushState(null, "", link.hash); // Keeps the selected section reflected in the address bar.
        scrollToSection(target); // Uses the short controlled scroll for this destination.
    }); // Finishes same-page link handling.
}); // Finishes quick navigation setup.

window.addEventListener("wheel", stopSectionScroll, { passive: true }); // Lets wheel scrolling immediately take control from the animation.
window.addEventListener("touchstart", stopSectionScroll, { passive: true }); // Lets touch scrolling immediately take control from the animation.
window.addEventListener("keydown", stopSectionScroll); // Lets keyboard navigation immediately stop the animation.

function closeMobileMenu(returnFocus) { // Closes the mobile menu and optionally restores keyboard focus.
    if (!(menuToggle instanceof HTMLButtonElement) || !(siteHeader instanceof HTMLElement)) return; // Avoids operating on missing or unexpected elements.
    siteHeader.classList.remove("is-open"); // Hides the expanded navigation menu.
    menuToggle.setAttribute("aria-expanded", "false"); // Exposes the collapsed state to assistive technology.
    if (returnFocus) menuToggle.focus(); // Returns focus to the toggle after Escape closes the menu.
} /* Closes the shared mobile-menu function. */

if (menuToggle instanceof HTMLButtonElement && siteHeader instanceof HTMLElement) { // Adds interactions when the mobile menu elements exist.
    menuToggle.addEventListener("click", () => { // Lets mouse, touch, and keyboard activate the menu toggle.
        const isOpen = siteHeader.classList.toggle("is-open"); // Opens or closes the navigation and records its new state.
        menuToggle.setAttribute("aria-expanded", String(isOpen)); // Keeps the announced button state synchronized with the menu.
    }); // Finishes the menu toggle handler.
    navigationLinks.forEach((link) => { // Adds close-after-navigation behavior to every section link.
        link.addEventListener("click", () => closeMobileMenu(false)); // Closes the mobile menu when a destination is selected.
    }); // Finishes the section-link handlers.
    document.addEventListener("pointerdown", (event) => { // Detects taps or clicks outside an open navigation.
        if (siteHeader.classList.contains("is-open") && event.target instanceof Node && !siteHeader.contains(event.target)) closeMobileMenu(false); // Closes the menu only for outside interactions.
    }); // Finishes outside-click handling.
    document.addEventListener("keydown", (event) => { // Supports keyboard dismissal of the expanded menu.
        if (event.key === "Escape" && siteHeader.classList.contains("is-open")) closeMobileMenu(true); // Closes the menu and restores focus on Escape.
    }); // Finishes Escape-key handling.
} /* Closes the responsive-menu guard. */

function setActiveNavigation(sectionId) { // Marks the navigation link for the section currently in view.
    navigationLinks.forEach((link) => { // Checks every section link against the visible section identifier.
        if (link.getAttribute("href") === `#${sectionId}`) link.setAttribute("aria-current", "location"); // Marks the matching section as current.
        else link.removeAttribute("aria-current"); // Clears the active state from the other links.
    }); // Finishes updating section navigation states.
} /* Closes the active-navigation function. */

if ("IntersectionObserver" in window) { // Uses native observers for visibility-aware navigation and counters.
    const sectionObserver = new IntersectionObserver((entries) => { // Watches sections crossing the visible reading band.
        entries.forEach((entry) => { // Checks each section whose visibility changed.
            if (entry.isIntersecting) setActiveNavigation(entry.target.id); // Highlights the corresponding menu link.
        }); // Finishes processing visible sections.
    }, { rootMargin: "-20% 0px -65% 0px", threshold: 0 }); // Keeps active-link updates focused around the viewport's upper-middle area.
    sections.forEach((section) => sectionObserver.observe(section)); // Starts tracking all primary sections.

    const counterElements = document.querySelectorAll("[data-counter]"); // Finds statistics that already have real values in the HTML.
    const counterObserver = new IntersectionObserver((entries, observer) => { // Starts each count only when its value is visible.
        entries.forEach((entry) => { // Handles each statistic entering the viewport.
            if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) return; // Skips hidden entries and unexpected elements.

            const counter = entry.target; // Names the visible statistic being updated.
            const match = counter.textContent.trim().match(/^(\d+)(.*)$/); // Separates its existing number from any suffix.
            if (!match) { observer.unobserve(counter); return; } // Leaves unexpected content unchanged and stops observing it.
            const targetValue = Number(match[1]); // Uses the value already written in the HTML instead of inventing one.
            const suffix = match[2]; // Preserves the existing suffix, such as a plus sign.

            if (reducedMotion) { counter.textContent = `${targetValue}${suffix}`; observer.unobserve(counter); return; } // Skips animation for visitors who prefer reduced motion.
            const duration = 1100; // Sets a short, consistent animation duration.
            const startTime = performance.now(); // Captures a start time for smooth frame-based progress.
            const countUp = (currentTime) => { // Updates the counter once for each animation frame.
                const progress = Math.min((currentTime - startTime) / duration, 1); // Calculates progress and caps it at completion.
                const easedProgress = 1 - Math.pow(1 - progress, 3); // Slows the counter smoothly near its final value.
                counter.textContent = `${Math.floor(targetValue * easedProgress)}${suffix}`; // Shows the current whole-number value and original suffix.
                if (progress < 1) window.requestAnimationFrame(countUp); // Continues until the actual HTML value is reached.
                else observer.unobserve(counter); // Stops observing after this statistic animates once.
            }; // Finishes one counter animation frame.
            window.requestAnimationFrame(countUp); // Starts counting only after the value enters view.
        }); // Finishes processing the visible counter entries.
    }, { threshold: 0.35 }); // Waits for a useful portion of each statistic to be visible.
    counterElements.forEach((counter) => counterObserver.observe(counter)); // Starts one-time observation for each real statistic.
} else { // Keeps original statistic values visible in browsers without Intersection Observer.
    document.querySelectorAll("[data-counter]").forEach((counter) => { // Finds every existing statistic for the fallback.
        if (counter instanceof HTMLElement) counter.textContent = counter.textContent.trim(); // Preserves its original displayed value without animation.
    }); // Finishes the static counter fallback.
} // Finishes the visibility-based interactions.
