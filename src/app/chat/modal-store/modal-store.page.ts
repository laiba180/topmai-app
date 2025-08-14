import { Component, OnInit } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormControl } from '@angular/forms';
import { ModalController, AlertController } from '@ionic/angular';
import { UtilService } from '../../services/util.service';
import { WalletService } from '../../services/wallet.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-modal-store',
  templateUrl: './modal-store.page.html',
  styleUrls: ['./modal-store.page.scss'],
})
export class ModalStorePage implements OnInit {

  public uploadUserForm: UntypedFormGroup;
  public cards: any = [];

  formErrors = {
    total: ''
  };

  constructor(
    private router: Router,
    public modalController: ModalController,
    private util: UtilService,
    private wallet: WalletService,
    private builder: UntypedFormBuilder,
    private alertController: AlertController
  ) {

    this.uploadUserForm = this.builder.group({
      profileId: [localStorage.getItem('perfilid')],
      total: [null, [Validators.required]]
    });

    this.uploadUserForm.valueChanges.subscribe(data => this.onValueChanged(data));
    this.onValueChanged();
  }

  ngOnInit() {
  }

  sendMovement() {
    if (this.uploadUserForm.valid) {
      this.util.loading18segundos('Enviando solicitud de pago...');
      console.log(this.uploadUserForm.value);
      this.wallet.payToStore(this.uploadUserForm.value).subscribe((res: any) => {
        this.util.closeLoading();
        this.util.presentToast('Solicitud enviada con éxito');
        this.dismiss();
      }, error => {
        this.util.closeLoading();
        this.util.presentToast('Ha ocurrido un error al enviar la solicitud');
      });
    } else {
      this.util.presentToast('Agregue un monto a recargar');
      this.validateAllFormFields(this.uploadUserForm);
    }
  }

  onValueChanged(data?: any) {
    if (!this.uploadUserForm) { return; }
    const form = this.uploadUserForm;

    for (const field in this.formErrors) {
      const control = form.get(field);
      this.formErrors[field] = '';
      if (control && control.dirty && !control.valid) {
        for (const key in control.errors) {
          this.formErrors[field] += true;
          console.log(key);
        }
      }
    }
  }

  validateAllFormFields(formGroup: UntypedFormGroup) {
    Object.keys(formGroup.controls).forEach(field => {
      const control = formGroup.get(field);
      if (control instanceof UntypedFormControl) {
        control.markAsDirty({ onlySelf: true });
        this.onValueChanged();
      } else if (control instanceof UntypedFormGroup) {
        this.validateAllFormFields(control);
      }
    });
  }

  dismiss() {
    this.modalController.dismiss({
      dismissed: false
    });
  }

}
