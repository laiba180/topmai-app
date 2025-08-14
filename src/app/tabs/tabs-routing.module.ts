import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TabsPage } from './tabs.page';
import { authGuard } from '../guards/auth.guard';
import { needProfileGuard } from '../guards/need-profile.guard';

const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'home',
        loadChildren: () => import('../home/home.module').then(m => m.HomePageModule)
      },
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      },
      {
        path: 'about-me',
        loadChildren: () => import('../about-me/about-me.module').then(m => m.AboutMePageModule),
        canActivate: [authGuard, needProfileGuard],
      },
      {
        path: 'topmaivideo',
        loadChildren: () => import('../topmaivideo/topmaivideo.module').then(m => m.TopmaivideoPageModule)
      },
      {
        path: 'singlesubcategory',
        loadChildren: () => import('../singlesubcategory/singlesubcategory.module').then(m => m.SinglesubcategoryPageModule)
      },
      {
        path: 'categories',
        loadChildren: () => import('../categories/categories.module').then(m => m.CategoriesPageModule)
      },
      {
        path: 'singlecategory',
        loadChildren: () => import('../singlecategory/singlecategory.module').then(m => m.SinglecategoryPageModule)
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TabsPageRoutingModule { }
