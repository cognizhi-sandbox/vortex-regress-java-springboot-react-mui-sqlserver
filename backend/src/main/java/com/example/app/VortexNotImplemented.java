package com.example.app;

/** Sentinel thrown by a red-phase stub; removed with the stubs at green. */
public class VortexNotImplemented extends RuntimeException {
  public VortexNotImplemented() {
    super("VortexNotImplemented");
  }
}
