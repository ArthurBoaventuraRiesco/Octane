package com.octane;
import com.octane.SimulationModels.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class SimulationServiceTest {
    private final VehicleCatalog catalog = new VehicleCatalog();
    private final SimulationService service = new SimulationService();
    @Test void stockPowerAndTorqueMatchCatalogue() {
        for (Vehicle vehicle: catalog.all()) {
            Result result = service.simulate(vehicle,Tune.stock());
            assertEquals(vehicle.baseHp(),result.hp());
            assertEquals(vehicle.baseTorque(),result.torque());
            assertEquals(13,result.curve().size());
        }
    }
    @Test void curvesMatchDisplayedPeaks() {
        Result result=service.simulate(catalog.find("golf"),new Tune(0.7,2,3,65,true,true,true));
        assertEquals(result.hp(),result.curve().stream().mapToInt(Point::hp).max().orElseThrow());
        assertEquals(result.torque(),result.curve().stream().mapToInt(Point::torque).max().orElseThrow());
        assertTrue(result.gain()>0);
    }
    @Test void naturallyAspiratedEngineIgnoresBoost() {
        Vehicle v=catalog.find("corolla");
        assertEquals(service.simulate(v,Tune.stock()).hp(),service.simulate(v,new Tune(1.0,0,0,50,false,false,false)).hp());
    }
    @Test void aggressiveTuneProducesWarnings() {
        Result result=service.simulate(catalog.find("golf"),new Tune(1.5,15,10,0,false,false,false));
        assertTrue(result.reliability()<60);
        assertFalse(result.warnings().isEmpty());
    }
}
