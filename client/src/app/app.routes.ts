import { Routes } from '@angular/router';
import { Layout } from './layout/layout';
import { Home as homeLayout } from './layout/home/home';
import { About as aboutLayout } from './layout/about/about';
import { Skills as skillsLayout} from './layout/skills/skills';
import { Projects as projectsLayout } from './layout/projects/projects';
import { Education as educationLayout } from './layout/education/education';
import { Admin } from './admin/admin';
import { Home } from './admin/home/home';
import { About } from './admin/about/about';
import { Skills } from './admin/skills/skills';
import { Projects } from './admin/projects/projects';
import { Education } from './admin/education/education';
import { Dashboard } from './admin/dashboard/dashboard';
import { Login } from './admin/login/login';
import { NotFound } from './not-found/not-found';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
    { path: '', component: Layout, children: [
        { path: '', redirectTo: 'home', pathMatch: 'full' },
        { path: 'home', component: homeLayout },
        { path: 'about', component: aboutLayout },
        { path: 'skills', component: skillsLayout },
        { path: 'projects', component: projectsLayout },
        { path: 'education', component: educationLayout },
    ]},
    { path: 'admin/login', component: Login },
    { path: 'admin', component: Admin, canActivate: [authGuard], children: [
        { path: '', redirectTo: 'home-admin', pathMatch: 'full' },
        { path: 'home-admin', component: Home },
        { path: 'about-admin', component: About },
        { path: 'skills-admin', component: Skills },
        { path: 'projects-admin', component: Projects },
        { path: 'education-admin', component: Education },
        { path: 'dashboard', component: Dashboard },
    ]},
    { path: '**', loadComponent: () => import('./not-found/not-found').then(m => m.NotFound) }
];