export type ProximityDockOptions = {
    itemSelector: string;
    maxLift?: number;
    maxScale?: number;
    influence?: number;
    stiffness?: number;
    damping?: number;
};

export function initProximityDock(
    container: HTMLElement | null,
    options: ProximityDockOptions,
) {
    if (!container) return;

    const items = Array.from(container.querySelectorAll<HTMLElement>(options.itemSelector));
    if (items.length === 0) return;

    const styles = getComputedStyle(container);
    const cssNumber = (name: string) => {
        const value = Number.parseFloat(styles.getPropertyValue(name));
        return Number.isFinite(value) ? value : undefined;
    };
    const maxLift = options.maxLift ?? cssNumber('--dock-item-max-lift') ?? 8;
    const maxScale = options.maxScale ?? cssNumber('--dock-item-max-scale') ?? 1.12;
    const influence = options.influence ?? cssNumber('--dock-item-influence') ?? 48;
    const stiffness = options.stiffness ?? cssNumber('--dock-item-spring-stiffness') ?? 0.18;
    const damping = options.damping ?? cssNumber('--dock-item-spring-damping') ?? 0.72;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pointerX: number | null = null;
    let frame = 0;
    const states = items.map(() => ({
        scale: 1,
        scaleVelocity: 0,
        lift: 0,
        liftVelocity: 0,
    }));

    const update = () => {
        frame = 0;

        items.forEach((item, index) => {
            const rect = item.getBoundingClientRect();
            const center = rect.left + rect.width / 2;
            const distance = pointerX === null
                ? influence * 2
                : Math.abs(pointerX - center);
            const falloff = pointerX === null
                ? 0
                : Math.max(0, 1 - Math.pow(distance / influence, 2));
            const influenceAmount = falloff * falloff * (3 - 2 * falloff);
            const state = states[index];

            if (reducedMotion) {
                state.scale = 1 + (maxScale - 1) * influenceAmount;
                state.lift = -maxLift * influenceAmount;
                state.scaleVelocity = 0;
                state.liftVelocity = 0;
            } else {
                const targetScale = 1 + (maxScale - 1) * influenceAmount;
                const targetLift = -maxLift * influenceAmount;

                state.scaleVelocity += (targetScale - state.scale) * stiffness;
                state.scaleVelocity *= damping;
                state.scale += state.scaleVelocity;

                state.liftVelocity += (targetLift - state.lift) * stiffness;
                state.liftVelocity *= damping;
                state.lift += state.liftVelocity;
            }

            item.style.setProperty('--dock-item-scale', state.scale.toFixed(4));
            item.style.setProperty('--dock-item-lift', `${state.lift.toFixed(2)}px`);
        });

        const settling = states.some((state) =>
            Math.abs(state.scaleVelocity) > 0.0001
            || Math.abs(state.liftVelocity) > 0.01
            || Math.abs(state.scale - 1) > 0.0001
            || Math.abs(state.lift) > 0.01
        );

        if (!reducedMotion && settling) {
            frame = window.requestAnimationFrame(update);
        }
    };

    const requestUpdate = () => {
        if (!frame) frame = window.requestAnimationFrame(update);
    };

    container.addEventListener('pointermove', (event) => {
        pointerX = event.clientX;
        requestUpdate();
    });

    container.addEventListener('pointerleave', () => {
        pointerX = null;
        requestUpdate();
    });

    items.forEach((item) => {
        item.addEventListener('focusin', () => {
            item.style.setProperty('--dock-item-scale', '1.05');
            item.style.setProperty('--dock-item-lift', '-4px');
        });

        item.addEventListener('focusout', () => {
            item.style.removeProperty('--dock-item-scale');
            item.style.removeProperty('--dock-item-lift');
        });
    });
}
