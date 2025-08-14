import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AboutMePage } from './about-me.page';

const routes: Routes = [
  {
    path: '',
    component: AboutMePage
  },
  {
    path: 'order-state',
    loadChildren: () => import('./order-state/order-state.module').then( m => m.OrderStatePageModule)
  },
  {
    path: 'my-publications',
    loadChildren: () => import('./my-publications/my-publications.module').then( m => m.MyPublicationsPageModule)
  },
  {
    path:'my-cart',
    loadChildren: () => import('./my-cart/my-cart.module').then(m => m.MyCartPageModule)
  },
  {
    path: 'my-profile',
    loadChildren: () => import('./my-profile/my-profile.module').then( m => m.MyProfilePageModule)
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AboutMePageRoutingModule {}
