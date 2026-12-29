// android/app/src/main/java/com/gabriellesote/ganka/WidgetJob.java
// De 15 em 15 minutos (o mínimo do Android), com internet, confere o humor do par. É a garantia de que o widget
// se acerta mesmo se um aviso não chegar. Só existe enquanto tem widget na tela.
package com.gabriellesote.ganka;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;

public class WidgetJob extends JobService {

    private static final int SEMPRE = 7301, AGORA = 7302;

    static void ligar(Context c) {
        JobScheduler s = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        ComponentName eu = new ComponentName(c, WidgetJob.class);
        boolean ja = false;
        for (JobInfo j : s.getAllPendingJobs()) ja |= j.getId() == SEMPRE;
        if (!ja) s.schedule(new JobInfo.Builder(SEMPRE, eu).setPeriodic(15 * 60_000L).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).build());
        s.schedule(new JobInfo.Builder(AGORA, eu).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build());
    }

    static void desligar(Context c) {
        JobScheduler s = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        s.cancel(SEMPRE);
        s.cancel(AGORA);
    }

    @Override
    public boolean onStartJob(JobParameters p) {
        new Thread(() -> {
            HumorWidget.buscarEDesenhar(getApplicationContext());
            jobFinished(p, false);
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters p) {
        return false; // o próximo já está marcado
    }
}
