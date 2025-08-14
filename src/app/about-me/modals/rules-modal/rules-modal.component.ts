import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-rules-modal',
  templateUrl: './rules-modal.component.html',
  styleUrls: ['./rules-modal.component.scss'],
})
export class RulesModalComponent  implements OnInit {
  rules = [ 
    {
      title: this.translate.instant('OFREECE_DESCRIPCIONES_CLARAS_TITULO'),
      description: this.translate.instant('OFREECE_DESCRIPCIONES_CLARAS_DESCRIPCION')
    },
    {
      title: this.translate.instant('SUBE_FOTOS_CALIDAD_TITULO'),
      description: this.translate.instant('SUBE_FOTOS_CALIDAD_DESCRIPCION')
    },
    {
      title: this.translate.instant('RESPONDE_RAPIDO_TITULO'),
      description: this.translate.instant('RESPONDE_RAPIDO_DESCRIPCION')
    },
    {
      title: this.translate.instant('ESTABLECE_PRECIOS_COMPETITIVOS_TITULO'),
      description: this.translate.instant('ESTABLECE_PRECIOS_COMPETITIVOS_DESCRIPCION')
    },
    {
      title: this.translate.instant('CUMPLE_PLAZOS_ENTREGA_TITULO'),
      description: this.translate.instant('CUMPLE_PLAZOS_ENTREGA_DESCRIPCION')
    },
    {
      title: this.translate.instant('TRANSPARENCIA_ESTADO_PRODUCTO_TITULO'),
      description: this.translate.instant('TRANSPARENCIA_ESTADO_PRODUCTO_DESCRIPCION')
    },
    {
      title: this.translate.instant('PROMOCIONA_PRODUCTOS_TITULO'),
      description: this.translate.instant('PROMOCIONA_PRODUCTOS_DESCRIPCION')
    },
    {
      title: this.translate.instant('CUMPLE_REGLAS_APP_TITULO'),
      description: this.translate.instant('CUMPLE_REGLAS_APP_DESCRIPCION')
    },
    {
      title: this.translate.instant('CALIFICA_COMPRADORES_TITULO'),
      description: this.translate.instant('CALIFICA_COMPRADORES_DESCRIPCION')
    },
    {
      title: this.translate.instant('ENTREGA_PRODUCTO_BUEN_ESTADO_TITULO'),
      description: this.translate.instant('ENTREGA_PRODUCTO_BUEN_ESTADO_DESCRIPCION')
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
