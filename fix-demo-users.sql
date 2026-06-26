-- Fix CivicLens demo user roles

update profiles
set role = 'admin',
name = 'Demo Admin'
where email = 'admin.civiclens@gmail.com';

update profiles
set role = 'citizen',
name = 'Demo Citizen'
where email = 'citizen.civiclens@gmail.com';

select id, name, email, role
from profiles
where email in (
'admin.civiclens@gmail.com',
'citizen.civiclens@gmail.com'
);
