import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { CourseDetailComponent } from './features/course-detail/course-detail.component';
import { CoursesComponent } from './features/courses/courses.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { EnrollComponent } from './features/enroll/enroll.component';
import { HomeComponent } from './features/home/home.component';
import { LoginComponent } from './features/login/login.component';
import { RegisterComponent } from './features/register/register.component';

export const routes: Routes = [
	{ path: '', redirectTo: '/home', pathMatch: 'full' },
	{ path: 'home', component: HomeComponent },
	{ path: 'courses', component: CoursesComponent },
	{ path: 'courses/:id', component: CourseDetailComponent },
	{ path: 'course/:id', redirectTo: 'courses/:id', pathMatch: 'full' },
	{ path: 'enroll/:id', component: EnrollComponent, canActivate: [authGuard] },
	{ path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
	{ path: 'login', component: LoginComponent },
	{ path: 'register', component: RegisterComponent },
	{ path: '**', redirectTo: '/home' }
];
