import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core'; 

@Component({
  selector: 'app-protection-modal',
  templateUrl: './protection-modal.component.html', 
  styleUrls: ['./protection-modal.component.scss'],
})
export class ProtectionModalComponent  implements OnInit {
  rules = [
    {
      title: this.translate.instant('PAGOS_SEGUROS_TITULO'),
      description: this.translate.instant('PAGOS_SEGUROS_DESCRIPCION')
    },
    {
      title: this.translate.instant('VERIFICACION_VENDEDORES_TITULO'),
      description: this.translate.instant('VERIFICACION_VENDEDORES_DESCRIPCION')
    },
    {
      title: this.translate.instant('REEMBOLSOS_GARANTIZADOS_TITULO'),
      description: this.translate.instant('REEMBOLSOS_GARANTIZADOS_DESCRIPCION')
    },
    {
      title: this.translate.instant('PLAZO_VERIFICACION_TITULO'),
      description: this.translate.instant('PLAZO_VERIFICACION_DESCRIPCION')
    },
    {
      title: this.translate.instant('GESTIONES_DISPUTA_TITULO'),
      description: this.translate.instant('GESTIONES_DISPUTA_DESCRIPCION')
    },
    {
      title: this.translate.instant('REEMBOLSOS_RAPIDOS_TITULO'),
      description: this.translate.instant('REEMBOLSOS_RAPIDOS_DESCRIPCION')
    },
    {
      title: this.translate.instant('SEGUIMIENTO_ENVIOS_TITULO'),
      description: this.translate.instant('SEGUIMIENTO_ENVIOS_DESCRIPCION')
    },
    {
      title: this.translate.instant('CUENTAS_PROTEGIDAS_TITULO'),
      description: this.translate.instant('CUENTAS_PROTEGIDAS_DESCRIPCION')
    },
    {
      title: this.translate.instant('SOPORTE_ACTIVO_TITULO'),
      description: this.translate.instant('SOPORTE_ACTIVO_DESCRIPCION')
    },
    {
      title: this.translate.instant('COMPROMISO_TRANSPARENCIA_TITULO'),
      description: this.translate.instant('COMPROMISO_TRANSPARENCIA_DESCRIPCION')
    }
  ];
  constructor(private modalController: ModalController,
    private translate: TranslateService
  ) {}

  ngOnInit() {}
  closeModal() {
    this.modalController.dismiss();
  }
}
