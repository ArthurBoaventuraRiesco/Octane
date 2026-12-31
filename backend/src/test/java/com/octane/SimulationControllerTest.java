package com.octane;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootTest @AutoConfigureMockMvc
class SimulationControllerTest {
    @Autowired MockMvc mvc;
    @Test void catalogReturnsFourVehicles() throws Exception { mvc.perform(get("/api/v1/vehicles")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(4)); }
    @Test void unknownVehicleReturns404() throws Exception { mvc.perform(get("/api/v1/vehicles/missing")).andExpect(status().isNotFound()); }
    @Test void incompleteTuneReturns400() throws Exception { mvc.perform(post("/api/v1/simulations").contentType(MediaType.APPLICATION_JSON).content("{\"vehicleId\":\"golf\",\"tune\":{}} ")).andExpect(status().isBadRequest()); }
    @Test void stockSimulationReturnsPower() throws Exception {
        String body="{\"vehicleId\":\"golf\",\"tune\":{\"boost\":0,\"fuel\":0,\"ignition\":0,\"cooling\":50,\"intake\":false,\"exhaust\":false,\"intercooler\":false}}";
        mvc.perform(post("/api/v1/simulations").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk()).andExpect(jsonPath("$.hp").value(230)).andExpect(jsonPath("$.curve.length()").value(13));
    }
}
