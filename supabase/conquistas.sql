-- Novas conquistas. Rode no SQL Editor do Supabase e depois publique a função complete-lesson.
insert into achievements (key,title,description,icon,xp_bonus,condition_type,condition_value,is_active,position)
select 'five_lessons','Mão na massa','Conclua 5 aulas.','hammer',75,'lessons_completed',5,true,5
where not exists (select 1 from achievements where key='five_lessons');
insert into achievements (key,title,description,icon,xp_bonus,condition_type,condition_value,is_active,position)
select 'perfect_3','Afiado','Gabarite 3 aulas.','target',75,'perfect_quizzes',3,true,6
where not exists (select 1 from achievements where key='perfect_3');
insert into achievements (key,title,description,icon,xp_bonus,condition_type,condition_value,is_active,position)
select 'perfect_all','Perfeccionista','Gabarite 7 aulas.','gem',150,'perfect_quizzes',7,true,7
where not exists (select 1 from achievements where key='perfect_all');
insert into achievements (key,title,description,icon,xp_bonus,condition_type,condition_value,is_active,position)
select 'correct_5','Bom de resposta','Acerte 5 questões.','check-check',30,'questions_correct',5,true,8
where not exists (select 1 from achievements where key='correct_5');
insert into achievements (key,title,description,icon,xp_bonus,condition_type,condition_value,is_active,position)
select 'correct_10','Mente rápida','Acerte 10 questões.','brain',60,'questions_correct',10,true,9
where not exists (select 1 from achievements where key='correct_10');
insert into achievements (key,title,description,icon,xp_bonus,condition_type,condition_value,is_active,position)
select 'days_3','Constância','Conclua aulas em 3 dias diferentes.','calendar-check',50,'study_days',3,true,10
where not exists (select 1 from achievements where key='days_3');
insert into achievements (key,title,description,icon,xp_bonus,condition_type,condition_value,is_active,position)
select 'days_7','Dedicação','Conclua aulas em 7 dias diferentes.','calendar-heart',120,'study_days',7,true,11
where not exists (select 1 from achievements where key='days_7');
insert into achievements (key,title,description,icon,xp_bonus,condition_type,condition_value,is_active,position)
select 'xp_400','Criador','Alcance 400 XP.','zap',0,'xp_reached',400,true,12
where not exists (select 1 from achievements where key='xp_400');
insert into achievements (key,title,description,icon,xp_bonus,condition_type,condition_value,is_active,position)
select 'xp_800','Profissional','Alcance 800 XP.','medal',0,'xp_reached',800,true,13
where not exists (select 1 from achievements where key='xp_800');
insert into achievements (key,title,description,icon,xp_bonus,condition_type,condition_value,is_active,position)
select 'xp_1200','Mestre','Alcance 1.200 XP.','crown',0,'xp_reached',1200,true,14
where not exists (select 1 from achievements where key='xp_1200');
