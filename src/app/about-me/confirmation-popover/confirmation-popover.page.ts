import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormControl } from '@angular/forms';
import { PublicationService } from '../../services/publication.service';
import { UtilService } from '../../services/util.service';
import { AuthenticationService } from 'src/app/services/authentication.service';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-confirmation-popover',
  templateUrl: './confirmation-popover.page.html',
  styleUrls: ['./confirmation-popover.page.scss'],
})  
export class ConfirmationPopoverPage implements OnInit {

  public registerDirForm: UntypedFormGroup;
  formErrors = {
    name: '',
    lastName: '',
    profileId: '',
    street: '',
    province: '',
    city: '',
    postalCode: '',
    phone: '',
    mail: ''
  };

  constructor(
    public modalController: ModalController,
    private builder: UntypedFormBuilder,
    private service: PublicationService,
    private util: UtilService,
    private readonly authenticationService: AuthenticationService,
    private translate: TranslateService
  ) {
  }

  ngOnInit() {
    this.registerDirForm = this.builder.group({
      name: [null, [Validators.required, Validators.minLength(2)]],
      lastName: [null, [Validators.required, Validators.minLength(2)]],
      profileId: [this.authenticationService.userId,  [Validators.required]],
      phone: [null, [Validators.required]],
      mail: [null, [Validators.required]],
      street: [null, [Validators.required]],
      province: [null, [Validators.required]],
      city: [null, [Validators.required]],
      postalCode: [null, [Validators.required]],
      active: [false]
    });

    this.registerDirForm.valueChanges.subscribe(data => this.onValueChanged(data));
    this.onValueChanged();
  }

  dismiss() {
    this.modalController.dismiss({
      dismissed: false
    });
  }


  saveAddress() {
    console.log(this.registerDirForm);
    if (this.registerDirForm.valid) {
      this.util.loading18segundos(this.translate.instant('REGISTRANDO_DIRECCION'));
      this.service.createAddress(this.registerDirForm.value).subscribe((res: any) => {
        this.util.closeLoading();
        this.util.presentToast(this.translate.instant('DIRECCION_REGISTRADA_CORRECTAMENTE'));
        this.modalController.dismiss({
          dismissed: true
        });
      }, error => {
      });
    } else {
      this.util.closeLoading();
      this.util.presentToast(this.translate.instant('INGRESA_LOS_CAMPOS_DE_ENVIO'));
      this.validateAllFormFields(this.registerDirForm);
    }
  }

  onValueChanged(data?: any) {
    if (!this.registerDirForm) { return; }
    const form = this.registerDirForm;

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

}
