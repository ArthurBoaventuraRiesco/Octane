package com.octane;
import com.octane.SimulationModels.*;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;
/** Educational approximation only: not an ECU calibration model. */
@Service
public class SimulationService {
    private static final double HP_FACTOR = 7121.0; // mechanical hp from Nm and rpm
    public Result simulate(Vehicle v, Tune t) {
        double boost = v.turbo() ? t.boost() : 0;
        double thermalRisk = Math.max(0,boost-0.6)*(t.intercooler()?8:22) + Math.max(0,t.ignition()-3)*4 + Math.max(0,Math.abs(t.fuel())-8)*1.6;
        double fuelFactor = 1-Math.min(0.18,Math.abs(t.fuel()-boost*2)*0.007);
        double gainFactor = 1+boost*0.32+(t.intake()?0.025:0)+(t.exhaust()?0.035:0)+(t.intercooler()&&boost>0.3?0.02:0)+t.ignition()*0.004;
        int reliability = Math.max(5,Math.min(100,round(98-thermalRisk-Math.max(0,boost-0.8)*18+(t.cooling()-50)*0.13)));
        int requestedHp = round(v.baseHp()*gainFactor*fuelFactor*(reliability<35?0.9:1));
        int requestedTorque = round(v.baseTorque()*(1+(gainFactor-1)*1.08)*fuelFactor);
        List<Point> curve = new ArrayList<>();
        double endTorque = Math.min(requestedTorque,requestedHp*HP_FACTOR/v.redline());
        for (int i=0;i<=12;i++) {
            int rpm = round(1500+i*(v.redline()-1500)/12.0);
            double torque = i<=5 ? requestedTorque*(0.55+0.45*i/5.0) : requestedTorque+(endTorque-requestedTorque)*(i-5)/7.0;
            torque = Math.min(torque,requestedHp*HP_FACTOR/rpm);
            curve.add(new Point(rpm,round(torque*rpm/HP_FACTOR),round(torque)));
        }
        int hp = curve.stream().mapToInt(Point::hp).max().orElseThrow();
        int torque = curve.stream().mapToInt(Point::torque).max().orElseThrow();
        List<String> warnings = new ArrayList<>();
        if (!v.turbo() && t.boost()>0) warnings.add("Boost adjustment ignored for naturally aspirated engine.");
        if (boost>0.7 && !t.intercooler()) warnings.add("Elevated simulated intake temperature.");
        if (Math.abs(t.fuel())>10) warnings.add("Fuel trim far from the reference point.");
        if (t.ignition()>5) warnings.add("Elevated simulated knock risk.");
        if (reliability<60) warnings.add("Low simulated reliability.");
        return new Result(hp,torque,round((hp/(double)v.baseHp()-1)*100),Math.round(100*Math.max(2.5,6.8*Math.sqrt(v.mass()/1370.0)*Math.sqrt(230.0/hp)))/100.0,reliability,reliability>=80?"Baixo":reliability>=60?"Moderado":"Alto",List.copyOf(curve),List.copyOf(warnings));
    }
    private static int round(double value) { return (int)Math.round(value); }
}
