import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { DecideOrder } from './decide-order/decide-order';

   @NgModule({
     declarations: [
       App,
       DecideOrder
     ],
     imports: [
       BrowserModule,
       FormsModule,
       HttpClientModule,
       RouterModule.forRoot(routes)
     ],
     providers: [],
     bootstrap: [App]
   })
   export class AppModule { }