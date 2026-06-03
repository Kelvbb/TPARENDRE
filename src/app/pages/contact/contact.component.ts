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
    <div class="contact-page">
      <header class="page-header contact-header">
        <h1>Contact</h1>
        <p class="subtitle">Formulaire réactif avec validation</p>
      </header>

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
    </div>
  `,
  styles: `
    .contact-page {
      max-width: 480px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
    }

    .contact-header {
      text-align: center;
      width: 100%;
    }

    .subtitle {
      margin: 0;
    }

    form {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 1.35rem;
      padding: 1.75rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
    }

    form .btn {
      align-self: center;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .field .error {
      color: var(--danger);
      font-size: 0.85rem;
      font-weight: 500;
    }
    .success {
      width: 100%;
      padding: 1rem 1.25rem;
      background: rgba(74, 222, 128, 0.1);
      border: 1px solid rgba(74, 222, 128, 0.35);
      border-radius: var(--radius);
      color: var(--success);
      margin-bottom: 1.5rem;
      font-weight: 500;
      text-align: center;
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
