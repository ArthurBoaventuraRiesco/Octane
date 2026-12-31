package com.octane;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
public final class SimulationModels {
    private SimulationModels() {}
    public record Vehicle(String id, String name, String engine, int baseHp, int baseTorque, int redline, boolean turbo, int mass) {}
    public record Tune(@NotNull @DecimalMin("0") @DecimalMax("1.5") Double boost, @NotNull @Min(-15) @Max(15) Integer fuel, @NotNull @Min(0) @Max(10) Integer ignition, @NotNull @Min(0) @Max(100) Integer cooling, @NotNull Boolean intake, @NotNull Boolean exhaust, @NotNull Boolean intercooler) {
        public static Tune stock() { return new Tune(0.0,0,0,50,false,false,false); }
    }
    public record Request(@NotBlank String vehicleId, @NotNull @Valid Tune tune) {}
    public record Point(int rpm, int hp, int torque) {}
    public record Result(int hp, int torque, int gain, double zeroToHundred, int reliability, String risk, List<Point> curve, List<String> warnings) {}
}
