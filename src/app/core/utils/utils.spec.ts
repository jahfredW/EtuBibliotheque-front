import { HttpErrorResponse } from '@angular/common/http';
import { FormControl } from '@angular/forms';
import { errorMessage } from './error-message';
import { notBlank } from './validators';

describe('errorMessage', () => {
  it.each([
    [{ message: 'Login déjà pris' }, 'Login déjà pris'],
    [{ detail: 'Requête invalide' }, 'Requête invalide'],
    [null, 'Erreur serveur (500).'],
  ])('choisit le bon message pour %j', (error, attendu) => {
    expect(errorMessage(new HttpErrorResponse({ status: 500, error }))).toBe(attendu);
  });
});

describe('notBlank', () => {
  it.each([
    ['', false],
    ['   ', false],
    ['Ada', true],
  ])('la valeur "%s" est valide : %s', (valeur, valide) => {
    expect(new FormControl(valeur, notBlank).valid).toBe(valide);
  });
});
