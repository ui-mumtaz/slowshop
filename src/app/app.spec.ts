import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { Lab } from './pages/lab';

const text = (root: HTMLElement, selector: string) =>
  root.querySelector(selector)?.textContent?.trim();

describe('App', () => {
  it('shows eleven pages in the menu', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('nav a:not(.logo)').length).toBe(11);
  });
});

describe('Angular lab', () => {
  async function lab() {
    const fixture = TestBed.createComponent(Lab);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const click = async (id: string) => {
      root.querySelector<HTMLButtonElement>(id)!.click();
      await fixture.whenStable();
    };
    return { root, click };
  }

  it('makes a new template object only when a value inside it changes', async () => {
    const { root, click } = await lab();
    await click('#same');
    await click('#same');
    expect(Number(text(root, '#checks'))).toBeGreaterThanOrEqual(3);
    expect(text(root, '#objects')).toBe('1');
    await click('#color');
    expect(text(root, '#objects')).toBe('2');
  });

  it('does not update an OnPush child when only the inside of the object changes', async () => {
    const { root, click } = await lab();
    await click('#mutate');
    expect(text(root, '#real-price')).toBe('110');
    expect(text(root, '#child-price')).toBe('100');
    await click('#replace');
    expect(text(root, '#child-price')).toBe('120');
  });
});
