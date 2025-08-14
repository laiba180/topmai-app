import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ChatBottomToolbarPage } from './chat-bottom-toolbar.page';

const routes: Routes = [
  {
    path: '',
    component: ChatBottomToolbarPage,
    children: [
      {
        path: 'chat-list',
        loadChildren: () => import('../chat/chats-list/chats-list.module').then( m => m.ChatsListPageModule)
      },
      {
        path: 'contact-list',
        loadChildren: () => import('../chat/contact-list/contact-list.module').then( m => m.ContactListPageModule)
      },
      {
        path: 'one-chat/:id1/:id2',
        loadChildren: () => import('../chat/one-chat/one-chat.module').then( m => m.OneChatPageModule)
      },
      {
        path: 'wallet',
        loadChildren: () => import('../chat/wallet/wallet.module').then( m => m.WalletPageModule)
      },
      {
        path: 'profile',
        loadChildren: () => import('../chat/profile1/profile1.module').then( m => m.Profile1PageModule)
      },
        {
        path: 'add-contact',
        loadChildren: () => import('../chat/add-contact/add-contact.module').then( m => m.AddContactPageModule)
      },
   
      {
        path: '',
        redirectTo: 'chat-list',
        pathMatch: 'full'
      },
      {
        path: 'oneChat/:id1/:id2',
        redirectTo: 'one-chat/:id1/:id2',
        pathMatch: 'full'
      },
 
    ]
  },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ChatBottomToolbarPageRoutingModule {}
