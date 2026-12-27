import { Validators } from '@angular/forms';

// Comme @NotBlank côté back : obligatoire et pas seulement des espaces
export const notBlank = [Validators.required, Validators.pattern(/\S/)];
