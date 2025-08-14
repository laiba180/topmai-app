import { Component, OnInit } from '@angular/core';
import {
  UntypedFormGroup,
  UntypedFormBuilder,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';
import { ChatService } from '../../services/chat.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  credentialForm: UntypedFormGroup;
  uid: string;
  perfilinfoonview: any;
  clickiniciarsesion: string;
  logincon: string;
  loginvalor: string;

  constructor(
    private fb: UntypedFormBuilder,
    private router: Router,
    private loadingController: LoadingController
  ) {}

  gotohome() {
    this.router.navigateByUrl('/tabs/home', { replaceUrl: true });
  }

  ngOnInit() {
    this.credentialForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  async signUp() {
    const loading = await this.loadingController.create();
    await loading.present();
    console.log('data registrando', this.credentialForm.value);
  }

  async signIn() {
    const loading = await this.loadingController.create();
    await loading.present();
  }

  // Easy access for form fields
  get email() {
    return this.credentialForm.get('email');
  }

  get password() {
    return this.credentialForm.get('password');
  }
}
