import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <h1>Contact</h1>
    <p class="subtitle">Formulaire réactif avec validation</p>

    @if (submitted()) {
      <div class="success" role="status">
        Merci ! Votre message a bien été envoyé (simulation côté client).
      </div>
    }

    <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
      <div class="field">
        <label for="nom">Nom</label>
        <input id="nom" type="text" formControlName="nom" />
        @if (form.controls.nom.touched && form.controls.nom.hasError('required')) {
          <span class="error">Le nom est obligatoire.</span>
        }
        @if (form.controls.nom.touched && form.controls.nom.hasError('minlength')) {
          <span class="error">Le nom doit contenir au moins 3 caractères.</span>
        }
      </div>

      <div class="field">
        <label for="email">Email</label>
        <input id="email" type="email" formControlName="email" />
        @if (form.controls.email.touched && form.controls.email.hasError('required')) {
          <span class="error">L'email est obligatoire.</span>
        }
        @if (form.controls.email.touched && form.controls.email.hasError('email')) {
          <span class="error">Format d'email invalide.</span>
        }
      </div>

      <div class="field">
        <label for="message">Message</label>
        <textarea id="message" rows="5" formControlName="message"></textarea>
        @if (form.controls.message.touched && form.controls.message.hasError('required')) {
          <span class="error">Le message est obligatoire.</span>
        }
        @if (form.controls.message.touched && form.controls.message.hasError('minlength')) {
          <span class="error">Le message doit contenir au moins 10 caractères.</span>
        }
      </div>

      <button type="submit" class="btn" [disabled]="form.invalid">Envoyer</button>
    </form>
  `,
  styles: `
    .subtitle {
      color: var(--text-muted);
      margin-bottom: 2rem;
    }
    form {
      max-width: 480px;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    label {
      font-size: 0.9rem;
      color: var(--text-muted);
    }
    input,
    textarea {
      padding: 0.65rem 1rem;
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--surface);
      color: var(--text);
      font-family: inherit;
      font-size: 1rem;
    }
    .error {
      color: var(--danger);
      font-size: 0.85rem;
    }
    .success {
      padding: 1rem 1.25rem;
      background: rgba(34, 197, 94, 0.15);
      border: 1px solid #22c55e;
      border-radius: var(--radius);
      color: #4ade80;
      margin-bottom: 1.5rem;
      max-width: 480px;
    }
    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);

  readonly submitted = signal(false);

  readonly form = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitted.set(true);
    this.form.reset();
  }
}
